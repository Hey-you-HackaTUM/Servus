package de.naduda.features.moderation.model;

/** How many submissions of a challenge wait for their review. */
public record Waiting(Long challengeId, long submissions) {
}
