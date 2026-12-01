package de.naduda.features.moderation.model;

import java.time.Instant;

import de.naduda.shared.model.SubmissionStatus;

/**
 * What a review needs to know about a submitted item, whatever its kind.
 *
 * @param text        the answer, or the title of a photo
 * @param pictureFile the stored picture of a photo, null for text
 */
public record Submission(
        Long id,
        Long challengeId,
        String text,
        SubmissionStatus status,
        Instant createdAt,
        String pictureFile) {
}
