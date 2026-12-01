package de.naduda.features.challenge.dto;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.model.ChallengeStatus;
import de.naduda.features.challenge.model.ChallengeType;

/** What everyone may know about a challenge. */
public record ChallengeResponse(
        String slug,
        ChallengeType type,
        String title,
        String instruction,
        ChallengeStatus status,
        String design,
        boolean visitorUploads,
        Instant startsAt,
        Instant endsAt) {

    public static ChallengeResponse of(Challenge challenge) {
        return new ChallengeResponse(
                challenge.getSlug(),
                challenge.getType(),
                challenge.getTitle(),
                challenge.getInstruction(),
                challenge.getStatus(),
                challenge.getDesign(),
                challenge.isVisitorUploads(),
                challenge.getStartsAt(),
                challenge.getEndsAt());
    }
}
