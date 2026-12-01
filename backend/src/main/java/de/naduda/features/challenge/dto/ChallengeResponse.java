package de.naduda.features.challenge.dto;

import java.time.Instant;

import jakarta.annotation.Nullable;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.model.ChallengeStatus;
import de.naduda.features.challenge.spi.ChallengeSettings;

/**
 * What everyone may know about a challenge.
 *
 * @param type     the challenge type, e.g. "check-in"; decides which page and which actions apply
 * @param settings the settings only this type has
 */
public record ChallengeResponse(
        String slug,
        String type,
        String title,
        String instruction,
        ChallengeStatus status,
        String design,
        @Nullable Instant startsAt,
        @Nullable Instant endsAt,
        ChallengeSettings settings) {

    public static ChallengeResponse of(Challenge challenge, ChallengeSettings settings) {
        return new ChallengeResponse(
                challenge.getSlug(),
                challenge.getType(),
                challenge.getTitle(),
                challenge.getInstruction(),
                challenge.getStatus(),
                challenge.getDesign(),
                challenge.getStartsAt(),
                challenge.getEndsAt(),
                settings);
    }
}
