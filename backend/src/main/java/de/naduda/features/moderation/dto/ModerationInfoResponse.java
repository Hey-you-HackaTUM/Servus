package de.naduda.features.moderation.dto;

/**
 * So the forms of a challenge can say honestly who looks at a submission.
 *
 * @param used      submissions of this challenge are sent to an AI service
 * @param automatic and it decides clear cases by itself
 */
public record ModerationInfoResponse(boolean used, boolean automatic) {
}
