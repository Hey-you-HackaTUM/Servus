package de.naduda.features.identity.model;

/** What someone who signed in may do. */
public enum Role {
    /** Sets up challenges, reviews submissions, manages stickers. */
    ORGANIZER,
    /** Everything an organizer does, and manages the people who may sign in. */
    ADMIN
}
