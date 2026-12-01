package de.naduda.features.challenge.config;

import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.type.filter.AssignableTypeFilter;
import org.springframework.util.ClassUtils;

import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.spi.ChallengeSettings;
import tools.jackson.databind.JacksonModule;
import tools.jackson.databind.module.SimpleModule;

/**
 * Tells the JSON mapper the shapes "settings" and "results" can have: every class under
 * challenge/types that is a ChallengeSettings or ChallengeResults, under the name its @JsonTypeName
 * gives. That is how {"type": "poll", ...} becomes the poll's settings without the engine knowing polls.
 *
 * The classes are found by looking through the package, not through the type handlers: the JSON
 * mapper is needed by almost everything, so it must not wait for beans that need almost everything.
 */
@Configuration
public class ChallengeTypeJsonConfiguration {

    /** Where challenge types live. */
    private static final String TYPES_PACKAGE = "de.naduda.features.challenge.types";

    @Bean
    public JacksonModule challengeTypesModule() {
        ClassPathScanningCandidateComponentProvider shapes = new ClassPathScanningCandidateComponentProvider(false);
        shapes.addIncludeFilter(new AssignableTypeFilter(ChallengeSettings.class));
        shapes.addIncludeFilter(new AssignableTypeFilter(ChallengeResults.class));
        SimpleModule module = new SimpleModule("challenge-types");
        for (BeanDefinition shape : shapes.findCandidateComponents(TYPES_PACKAGE)) {
            module.registerSubtypes(ClassUtils.resolveClassName(shape.getBeanClassName(), getClass().getClassLoader()));
        }
        return module;
    }
}
