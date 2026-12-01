package de.naduda.features.moderation.model;

/** Why the AI would not approve something. NONE only goes with APPROVE. */
public enum AiCategory {
    NONE, INSULT, HATE, HARASSMENT, THREAT, SEXUAL, VIOLENCE, PERSONAL_DATA, NEGATIVE, SPAM, MANIPULATION,
    /** It has nothing to do with the challenge, or breaks a rule the organizer wrote for it. */
    OFF_TOPIC,
    OTHER,
    /** There was no usable answer from the AI. */
    UNAVAILABLE
}
