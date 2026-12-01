package de.naduda.features.moderation.dto;

import java.time.Instant;
import java.util.List;

import jakarta.annotation.Nullable;

import de.naduda.features.moderation.model.Actor;
import de.naduda.shared.model.SubmissionStatus;

/**
 * A submission with everything the quest desk shows about its review.
 *
 * @param kind     the kind of submission, e.g. "text-answer"; with the id it addresses the decision
 * @param image    address of a photo's picture, null for text
 * @param checking the AI check is queued or running
 * @param ai            the AI's advice, null while it has not looked
 * @param decidedByName the person of the team who decided, as far as it is known
 */
public record ModerationItemResponse(
        String kind,
        Long id,
        String text,
        @Nullable String image,
        SubmissionStatus status,
        Instant createdAt,
        boolean checking,
        @Nullable AiAdviceResponse ai,
        @Nullable Actor decidedBy,
        @Nullable String decidedByName,
        @Nullable Instant decidedAt,
        List<HistoryEntryResponse> history) {
}
