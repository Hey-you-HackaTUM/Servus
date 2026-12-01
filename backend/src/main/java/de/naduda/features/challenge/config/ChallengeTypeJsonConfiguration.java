package de.naduda.features.challenge.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import de.naduda.features.challenge.spi.ChallengeTypeHandler;
import tools.jackson.databind.JacksonModule;
import tools.jackson.databind.jsontype.NamedType;
import tools.jackson.databind.module.SimpleModule;

/**
 * Tells the JSON mapper which settings and results class belongs to which type name, taken from the
 * handlers. That is how {"type": "poll", ...} becomes the poll's settings without the engine knowing polls.
 */
@Configuration
public class ChallengeTypeJsonConfiguration {

    @Bean
    public JacksonModule challengeTypesModule(List<ChallengeTypeHandler<?, ?>> handlers) {
        SimpleModule module = new SimpleModule("challenge-types");
        for (ChallengeTypeHandler<?, ?> handler : handlers) {
            module.registerSubtypes(
                    new NamedType(handler.settingsClass(), handler.type()),
                    new NamedType(handler.resultsClass(), handler.type()));
        }
        return module;
    }
}
