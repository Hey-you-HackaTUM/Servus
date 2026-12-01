package de.naduda.features.identity.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.identity.model.RefreshToken;
import de.naduda.features.identity.repository.RefreshTokenRepository;
import de.naduda.infrastructure.config.NadudaProperties;
import lombok.RequiredArgsConstructor;

/**
 * Refresh tokens: long random texts that keep someone signed in. The browser gets the token, the
 * database only its hash. A token works once.
 */
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private static final int TOKEN_BYTES = 32;

    private final RefreshTokenRepository tokens;
    private final NadudaProperties properties;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    /** A new token for this user. The returned text is the only copy of it. */
    @Transactional
    public String issueFor(Long userId) {
        byte[] secret = new byte[TOKEN_BYTES];
        random.nextBytes(secret);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(secret);
        tokens.save(new RefreshToken(userId, hashOf(token), clock.instant().plus(properties.identity().refreshTokenLifetime()), clock.instant()));
        return token;
    }

    /**
     * Uses a token up: it is removed, and if it was still good, the id of its user is returned.
     * Removing it in one step with the check means that the same token cannot be used twice at once.
     */
    @Transactional
    public Optional<Long> redeem(String token) {
        Optional<RefreshToken> found = tokens.findByTokenHash(hashOf(token));
        if (found.isEmpty() || tokens.deleteByTokenHash(found.get().getTokenHash()) == 0) {
            return Optional.empty();
        }
        return found.filter(stored -> stored.getExpiresAt().isAfter(clock.instant())).map(RefreshToken::getUserId);
    }

    /** Signs a person out everywhere: after a new password, or when they are no longer active. */
    @Transactional
    public void revokeAllOf(Long userId) {
        tokens.deleteByUserId(userId);
    }

    private static String hashOf(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }
}
