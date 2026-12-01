package de.naduda.features.challenge.spi;

import java.time.Instant;

import org.springframework.core.GenericTypeResolver;

import com.fasterxml.jackson.annotation.JsonTypeName;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.shared.error.InvalidRequestException;
import jakarta.persistence.DiscriminatorValue;

/**
 * A challenge type, as the engine sees it. To add a type, add a package under challenge/types with
 *
 * <ul>
 * <li>an entity that extends {@link Challenge}, with the type's name as its {@code @DiscriminatorValue},</li>
 * <li>its settings and its results, both with the same name as {@code @JsonTypeName},</li>
 * <li>one Spring bean that extends this class and says how settings are applied and results are made.</li>
 * </ul>
 *
 * Nothing has to be registered anywhere. The engine finds the bean; the type's name and its three
 * classes are read from the bean's type arguments and their annotations; creating, changing,
 * describing and showing challenges of the new type then work through the generic API, and the
 * new shapes appear in the API documentation.
 *
 * @param <C> the type's challenge entity
 * @param <S> the type's settings
 * @param <R> the type's results
 */
public abstract class ChallengeType<C extends Challenge, S extends ChallengeSettings, R extends ChallengeResults> {

    private final Class<C> challengeClass;
    private final Class<S> settingsClass;
    private final Class<R> resultsClass;
    private final String name;

    @SuppressWarnings("unchecked")
    protected ChallengeType() {
        Class<?>[] arguments = GenericTypeResolver.resolveTypeArguments(getClass(), ChallengeType.class);
        if (arguments == null) {
            throw new IllegalStateException(getClass().getSimpleName() + " has to say its challenge, settings and results classes");
        }
        this.challengeClass = (Class<C>) arguments[0];
        this.settingsClass = (Class<S>) arguments[1];
        this.resultsClass = (Class<R>) arguments[2];
        DiscriminatorValue discriminator = challengeClass.getAnnotation(DiscriminatorValue.class);
        if (discriminator == null) {
            throw new IllegalStateException(challengeClass.getSimpleName() + " has to be annotated with @DiscriminatorValue");
        }
        this.name = discriminator.value();
        requireName(settingsClass);
        requireName(resultsClass);
    }

    // ---------- what a type writes ----------

    /** A new challenge of this type with the type's default settings. The engine saves it. */
    protected abstract C newChallenge(String slug, String title, String instruction, Instant createdAt);

    /** Changes the type's own settings. A field that is null stays as it is. */
    protected abstract void applySettings(C challenge, S settings);

    protected abstract S settingsOf(C challenge);

    /** What a challenge of this type has to show right now. */
    protected abstract R resultsOf(C challenge);

    /**
     * Called before a challenge is deleted. Its rows in the type's own tables go with it by themselves
     * (foreign keys); a type overrides this for what the database cannot reach, such as stored files.
     */
    protected void deleting(C challenge) {
    }

    // ---------- what the engine uses; it only knows challenges, settings and results in general ----------

    /** The type's name in the API and in the database, e.g. "check-in". */
    public final String name() {
        return name;
    }

    public final Class<S> settingsClass() {
        return settingsClass;
    }

    public final Class<R> resultsClass() {
        return resultsClass;
    }

    public final boolean hasSettings(ChallengeSettings settings) {
        return settingsClass.isInstance(settings);
    }

    public final Challenge create(String slug, String title, String instruction, Instant createdAt) {
        return newChallenge(slug, title, instruction, createdAt);
    }

    public final void apply(Challenge challenge, ChallengeSettings settings) {
        if (!hasSettings(settings)) {
            throw new InvalidRequestException("These settings belong to another challenge type");
        }
        applySettings(challengeClass.cast(challenge), settingsClass.cast(settings));
    }

    public final ChallengeSettings settings(Challenge challenge) {
        return settingsOf(challengeClass.cast(challenge));
    }

    public final ChallengeResults results(Challenge challenge) {
        return resultsOf(challengeClass.cast(challenge));
    }

    public final void beforeDelete(Challenge challenge) {
        deleting(challengeClass.cast(challenge));
    }

    /** Settings and results are written to JSON under their @JsonTypeName; it has to be the type's name. */
    private void requireName(Class<?> shape) {
        JsonTypeName typeName = shape.getAnnotation(JsonTypeName.class);
        if (typeName == null || !typeName.value().equals(name)) {
            throw new IllegalStateException(
                    "%s has to be annotated with @JsonTypeName(\"%s\")".formatted(shape.getSimpleName(), name));
        }
    }
}
