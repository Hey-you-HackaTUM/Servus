package de.naduda.features.moderation.model;

/** Who decides about the submissions of a challenge. */
public enum ModerationMode {
    /** The AI decides clear cases, people decide the rest. */
    AUTO,
    /** The AI only advises, people decide everything. */
    SUGGEST,
    /** People decide everything, and nothing is sent to an AI. */
    MANUAL
}
