package de.naduda.features.sticker.service;

import java.security.SecureRandom;
import java.time.Clock;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.service.ChallengeLookup;
import de.naduda.features.sticker.dto.CreateStickerRequest;
import de.naduda.features.sticker.dto.PublicStickerResponse;
import de.naduda.features.sticker.dto.StickerResponse;
import de.naduda.features.sticker.dto.UpdateStickerRequest;
import de.naduda.features.sticker.model.Place;
import de.naduda.features.sticker.model.Sticker;
import de.naduda.features.sticker.repository.StickerRepository;
import de.naduda.infrastructure.config.NadudaProperties;
import de.naduda.shared.error.CodeTakenException;
import de.naduda.shared.error.NotFoundException;
import lombok.RequiredArgsConstructor;

/** QR stickers: a sticker carries a short code, the code points to a challenge. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StickerService {

    /** No 0/O and 1/I, so a code can be read off a sticker and typed in by hand. */
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int CODE_LENGTH = 5;
    /** A sticker opens <address>/<code>, so a code must not clash with a page or folder of the app. */
    private static final Set<String> RESERVED = Set.of("API", "ASSETS", "CHALLENGES", "SCREEN", "DESK", "ADMIN", "DOCS");

    private final StickerRepository stickers;
    private final ChallengeLookup challenges;
    private final NadudaProperties properties;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    /** All stickers, or those of one challenge, newest first. */
    public List<StickerResponse> findAll(String challengeSlug) {
        List<Sticker> found = challengeSlug == null
                ? stickers.findAllByOrderByCreatedAtDescCodeAsc()
                : stickers.findByChallengeIdOrderByCreatedAtDescCodeAsc(challenges.require(challengeSlug).getId());
        return found.stream().map(this::describe).toList();
    }

    /** What a phone may learn after scanning. */
    public PublicStickerResponse resolve(String code) {
        Sticker sticker = requireActive(code);
        return new PublicStickerResponse(sticker.getCode(), sticker.getChallenge().getSlug(), sticker.getLabel(), urlOf(sticker));
    }

    /** Counts a scan. Nothing about the person is stored: no address, no device, no location. */
    @Transactional
    public void countScan(String code) {
        stickers.countScan(requireActive(code).getCode(), clock.instant());
    }

    /** The sticker's QR code as an SVG picture. It only reveals the sticker's address. */
    public String qrCode(String code) {
        return StickerQrCode.svg(urlOf(require(code)));
    }

    /** A QR code with the address of a challenge's page, for screens that invite people in. No sticker is needed for it. */
    public String qrCodeOfChallenge(String slug) {
        return StickerQrCode.svg(StringUtils.stripEnd(properties.publicUrl(), "/") + "/challenges/" + challenges.require(slug).getSlug());
    }

    /** With a code: a sticker with exactly that code, if it is free. Without: a random code. */
    @Transactional
    public StickerResponse create(CreateStickerRequest request) {
        Challenge challenge = challenges.require(request.challengeSlug());
        if (request.code() != null) {
            String code = request.code().toUpperCase(Locale.ROOT);
            if (RESERVED.contains(code) || stickers.insertIfFree(code, challenge.getId(), request.label(), clock.instant()) == 0) {
                throw new CodeTakenException("This code is taken or reserved");
            }
            return describe(placed(code, request.place()));
        }
        String code = randomCode();
        while (RESERVED.contains(code) || stickers.insertIfFree(code, challenge.getId(), request.label(), clock.instant()) == 0) {
            code = randomCode();
        }
        return describe(placed(code, request.place()));
    }

    @Transactional
    public StickerResponse update(String code, UpdateStickerRequest changes) {
        Sticker sticker = require(code);
        if (changes.challengeSlug() != null) {
            sticker.setChallenge(challenges.require(changes.challengeSlug()));
        }
        if (changes.label() != null) {
            sticker.setLabel(changes.label());
        }
        if (changes.active() != null) {
            sticker.setActive(changes.active());
        }
        return describe(sticker);
    }

    /** Puts a sticker on the map, or moves it. */
    @Transactional
    public StickerResponse place(String code, Place place) {
        Sticker sticker = require(code);
        sticker.setPlace(place);
        return describe(sticker);
    }

    /** Takes a sticker off the map; the sticker itself stays. */
    @Transactional
    public StickerResponse removePlace(String code) {
        return place(code, null);
    }

    private Sticker placed(String code, Place place) {
        Sticker sticker = require(code);
        sticker.setPlace(place);
        return sticker;
    }

    private Sticker require(String code) {
        return stickers.findById(code.toUpperCase(Locale.ROOT)).orElseThrow(() -> new NotFoundException("Unknown sticker"));
    }

    /** Paused stickers look like unknown ones. */
    private Sticker requireActive(String code) {
        return stickers.findById(code.toUpperCase(Locale.ROOT)).filter(Sticker::isActive)
                .orElseThrow(() -> new NotFoundException("This sticker is not active"));
    }

    private String randomCode() {
        StringBuilder code = new StringBuilder();
        for (int letter = 0; letter < CODE_LENGTH; letter++) {
            code.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return code.toString();
    }

    private String urlOf(Sticker sticker) {
        return StringUtils.stripEnd(properties.publicUrl(), "/") + "/" + sticker.getCode().toLowerCase(Locale.ROOT);
    }

    private StickerResponse describe(Sticker sticker) {
        return new StickerResponse(sticker.getCode(), sticker.getChallenge().getSlug(), sticker.getLabel(), urlOf(sticker),
                sticker.getPlace(), sticker.isActive(), sticker.getScans(), sticker.getLastScanAt(), sticker.getCreatedAt());
    }
}
