package de.naduda.features.challenge.service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.spi.ChallengeSettings;
import de.naduda.features.challenge.spi.ChallengeType;
import de.naduda.shared.error.InvalidRequestException;

/** All challenge types the app has, found through Spring. The engine asks this registry instead of knowing a type itself. */
@Component
public class ChallengeTypeRegistry {

    private final Map<String, ChallengeType<?, ?, ?>> types;

    public ChallengeTypeRegistry(List<ChallengeType<?, ?, ?>> types) {
        this.types = types.stream().collect(Collectors.toMap(ChallengeType::name, Function.identity()));
    }

    public ChallengeType<?, ?, ?> of(Challenge challenge) {
        return types.get(challenge.getType());
    }

    /** The type these settings belong to; a new challenge gets its type this way. */
    public ChallengeType<?, ?, ?> withSettings(ChallengeSettings settings) {
        return types.values().stream().filter(type -> type.hasSettings(settings)).findFirst()
                .orElseThrow(() -> new InvalidRequestException("Unknown challenge type"));
    }
}
