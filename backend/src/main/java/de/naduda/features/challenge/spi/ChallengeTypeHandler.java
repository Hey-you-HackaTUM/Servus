package de.naduda.features.challenge.spi;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;

/**
 * What a challenge type contributes to the engine. To add a type, add a package under
 * challenge/types with an entity that extends {@link Challenge}, its settings and results (both
 * annotated with {@code @JsonTypeName} and the type's name), and one Spring bean that implements
 * this interface. The engine finds it by itself: creating, changing, describing and showing
 * challenges of the new type then work through the generic API.
 *
 * @param <C> the type's challenge entity
 * @param <S> the type's settings
 */
public interface ChallengeTypeHandler<C extends Challenge, S extends ChallengeSettings> {

    /** The type's name in the API and in the database, e.g. "check-in". Lower case, words joined by dashes. */
    String type();

    Class<C> challengeClass();

    Class<S> settingsClass();

    Class<? extends ChallengeResults> resultsClass();

    /** A new challenge of this type with the type's default settings. The engine saves it. */
    C newChallenge(String slug, String title, String instruction, Instant createdAt);

    /** Changes the type's own settings. A field that is null stays as it is. */
    void applySettings(C challenge, S settings);

    S settingsOf(C challenge);

    /** What a challenge of this type has to show right now. */
    ChallengeResults resultsOf(C challenge);

    /**
     * Called before a challenge is deleted. Its rows in the type's own tables go with it by themselves
     * (foreign keys); a type overrides this for what the database cannot reach, such as stored files.
     */
    default void deleting(C challenge) {
    }
}
