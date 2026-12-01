package de.naduda.features.challenge.model;

/** The base types a challenge can be built from. Each one has its own feature package. */
public enum ChallengeType {
    /** One tap that is counted ("I got a coffee"). */
    CHECK_IN,
    /** A short text that is reviewed before it is public. */
    TEXT_ANSWER,
    /** One choice among a few options. */
    POLL,
    /** "This or that" between two photos; people may upload their own. */
    PHOTO_RANKING
}
