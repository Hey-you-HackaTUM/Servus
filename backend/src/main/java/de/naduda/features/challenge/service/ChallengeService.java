package de.naduda.features.challenge.service;

import java.time.Clock;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.dto.ChallengeResponse;
import de.naduda.features.challenge.dto.CreateChallengeRequest;
import de.naduda.features.challenge.dto.UpdateChallengeRequest;
import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.repository.ChallengeRepository;
import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.spi.ChallengeType;
import de.naduda.shared.error.CodeTakenException;
import lombok.RequiredArgsConstructor;

/**
 * The engine: creates, changes, describes and shows challenges of any type. What is specific to a
 * type (its settings, its results) comes from that type through the registry.
 */
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ChallengeService {

    private final ChallengeRepository challenges;
    private final ChallengeLookup lookup;
    private final ChallengeTypeRegistry types;
    private final Clock clock;

    public List<ChallengeResponse> findAll() {
        return challenges.findAllByOrderByCreatedAtAscIdAsc().stream().map(this::describe).toList();
    }

    public ChallengeResponse find(String slug) {
        return describe(lookup.require(slug));
    }

    public ChallengeResults results(String slug) {
        Challenge challenge = lookup.require(slug);
        return types.of(challenge).results(challenge);
    }

    @Transactional
    public ChallengeResponse create(CreateChallengeRequest request) {
        if (challenges.existsBySlug(request.slug())) {
            throw new CodeTakenException("This address is taken");
        }
        ChallengeType<?, ?, ?> type = types.withSettings(request.settings());
        Challenge challenge = type.create(request.slug(), request.title(), request.instruction(), clock.instant());
        if (request.design() != null) {
            challenge.setDesign(request.design());
        }
        challenge.setStartsAt(request.startsAt());
        challenge.setEndsAt(request.endsAt());
        Challenge saved = challenges.save(challenge);
        type.apply(saved, request.settings());
        return describe(saved);
    }

    @Transactional
    public ChallengeResponse update(String slug, UpdateChallengeRequest changes) {
        Challenge challenge = lookup.require(slug);
        if (changes.title() != null) {
            challenge.setTitle(changes.title());
        }
        if (changes.instruction() != null) {
            challenge.setInstruction(changes.instruction());
        }
        if (changes.status() != null) {
            challenge.setStatus(changes.status());
        }
        if (changes.design() != null) {
            challenge.setDesign(changes.design());
        }
        if (changes.startsAt() != null) {
            challenge.setStartsAt(changes.startsAt());
        }
        if (changes.endsAt() != null) {
            challenge.setEndsAt(changes.endsAt());
        }
        if (changes.settings() != null) {
            types.of(challenge).apply(challenge, changes.settings());
        }
        return describe(challenge);
    }

    /** Removes the challenge with everything people did in it. */
    @Transactional
    public void delete(String slug) {
        Challenge challenge = lookup.require(slug);
        types.of(challenge).beforeDelete(challenge);
        challenges.delete(challenge);
    }

    private ChallengeResponse describe(Challenge challenge) {
        return ChallengeResponse.of(challenge, types.of(challenge).settings(challenge));
    }
}
