package de.naduda.features.moderation.dto;

import de.naduda.shared.model.SubmissionStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * @param status APPROVED or REJECTED
 * @param text   optional corrected text; which texts are valid depends on the kind of submission
 */
public record DecisionRequest(@NotNull SubmissionStatus status, @Size(max = 500) String text) {
}
