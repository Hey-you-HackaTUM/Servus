package de.naduda.features.moderation.dto;

import java.time.Instant;

import de.naduda.features.moderation.model.AiCategory;
import de.naduda.features.moderation.model.AiDecision;
import de.naduda.features.moderation.model.Review;

public record AiAdviceResponse(AiDecision decision, AiCategory category, String reason, String model, Instant checkedAt) {

    /** Null while the AI has not looked at the submission. */
    public static AiAdviceResponse of(Review review) {
        if (review == null || review.getAiDecision() == null) {
            return null;
        }
        return new AiAdviceResponse(review.getAiDecision(), review.getAiCategory(), review.getAiReason(),
                review.getAiModel(), review.getAiCheckedAt());
    }
}
