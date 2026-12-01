package de.naduda.features.moderation.dto;

/** @param waiting submissions of this challenge that wait for their review */
public record WaitingResponse(String challengeSlug, long waiting) {
}
