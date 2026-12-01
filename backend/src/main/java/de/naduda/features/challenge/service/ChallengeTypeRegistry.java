package de.naduda.features.challenge.service;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.annotation.JsonTypeName;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.spi.ChallengeSettings;
import de.naduda.features.challenge.spi.ChallengeTypeHandler;
import de.naduda.shared.error.InvalidRequestException;

/**
 * All challenge types the app has, found through Spring. The engine asks this registry instead of
 * knowing a type itself; the casts between the generic and the type's own classes happen only here.
 */
@Component
public class ChallengeTypeRegistry {

    private final Map<String, ChallengeTypeHandler<?, ?>> handlers;

    public ChallengeTypeRegistry(List<ChallengeTypeHandler<?, ?>> handlers) {
        this.handlers = handlers.stream().collect(Collectors.toMap(ChallengeTypeHandler::type, Function.identity()));
        for (ChallengeTypeHandler<?, ?> handler : handlers) {
            requireTypeName(handler.settingsClass(), handler.type());
            requireTypeName(handler.resultsClass(), handler.type());
        }
    }

    /** Settings and results are written to JSON under their @JsonTypeName; it has to be the type's name. */
    private static void requireTypeName(Class<?> shape, String type) {
        JsonTypeName name = shape.getAnnotation(JsonTypeName.class);
        if (name == null || !name.value().equals(type)) {
            throw new IllegalStateException(
                    "%s has to be annotated with @JsonTypeName(\"%s\")".formatted(shape.getSimpleName(), type));
        }
    }

    public Collection<ChallengeTypeHandler<?, ?>> all() {
        return handlers.values();
    }

    /** A new challenge of the type these settings belong to. */
    public Challenge newChallenge(ChallengeSettings settings, String slug, String title, String instruction, Instant now) {
        return handlerFor(settings).newChallenge(slug, title, instruction, now);
    }

    public void applySettings(Challenge challenge, ChallengeSettings settings) {
        apply(handlerOf(challenge), challenge, settings);
    }

    public ChallengeSettings settingsOf(Challenge challenge) {
        return settings(handlerOf(challenge), challenge);
    }

    public ChallengeResults resultsOf(Challenge challenge) {
        return results(handlerOf(challenge), challenge);
    }

    public void deleting(Challenge challenge) {
        deleting(handlerOf(challenge), challenge);
    }

    private ChallengeTypeHandler<?, ?> handlerOf(Challenge challenge) {
        return handlers.get(challenge.getType());
    }

    private ChallengeTypeHandler<?, ?> handlerFor(ChallengeSettings settings) {
        return handlers.values().stream().filter(handler -> handler.settingsClass().isInstance(settings)).findFirst()
                .orElseThrow(() -> new InvalidRequestException("Unknown challenge type"));
    }

    private static <C extends Challenge, S extends ChallengeSettings> void apply(
            ChallengeTypeHandler<C, S> handler, Challenge challenge, ChallengeSettings settings) {
        if (!handler.settingsClass().isInstance(settings)) {
            throw new InvalidRequestException("These settings belong to another challenge type");
        }
        handler.applySettings(handler.challengeClass().cast(challenge), handler.settingsClass().cast(settings));
    }

    private static <C extends Challenge> void deleting(ChallengeTypeHandler<C, ?> handler, Challenge challenge) {
        handler.deleting(handler.challengeClass().cast(challenge));
    }

    private static <C extends Challenge> ChallengeSettings settings(ChallengeTypeHandler<C, ?> handler, Challenge challenge) {
        return handler.settingsOf(handler.challengeClass().cast(challenge));
    }

    private static <C extends Challenge> ChallengeResults results(ChallengeTypeHandler<C, ?> handler, Challenge challenge) {
        return handler.resultsOf(handler.challengeClass().cast(challenge));
    }
}
