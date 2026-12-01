package de.naduda.features.challenge.config;

import java.lang.annotation.Annotation;
import java.util.Comparator;
import java.util.List;
import java.util.function.Function;

import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springdoc.core.utils.SpringDocAnnotationsUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import de.naduda.features.challenge.spi.ChallengeTypeHandler;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.SpecVersion;
import io.swagger.v3.oas.models.media.Discriminator;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.media.StringSchema;

/**
 * Describes in the API documentation what the JSON mapper does at run time: "settings" and "results"
 * of a challenge are one of several shapes, told apart by "type". The shapes come from the handlers,
 * so a new challenge type appears in the documentation (and in generated clients) by itself.
 */
@Configuration
public class ChallengeTypeApiDocumentation {

    private static final String SCHEMAS = "#/components/schemas/";

    @Bean
    @Order(1)
    public OpenApiCustomizer challengeTypeSchemas(List<ChallengeTypeHandler<?, ?>> handlers) {
        List<ChallengeTypeHandler<?, ?>> byName = handlers.stream()
                .sorted(Comparator.comparing((ChallengeTypeHandler<?, ?> handler) -> handler.type())).toList();
        return api -> {
            describe(api.getComponents(), "ChallengeSettings", byName, ChallengeTypeHandler::settingsClass);
            describe(api.getComponents(), "ChallengeResults", byName, ChallengeTypeHandler::resultsClass);
        };
    }

    /** Replaces the schema of the common interface by "one of the types' schemas", each with its own value of "type". */
    private static void describe(Components components, String name, List<ChallengeTypeHandler<?, ?>> handlers,
            Function<ChallengeTypeHandler<?, ?>, Class<?>> shapeOf) {
        Schema<Object> oneOfTheTypes = new Schema<>();
        Discriminator discriminator = new Discriminator().propertyName("type");
        for (ChallengeTypeHandler<?, ?> handler : handlers) {
            Class<?> shape = shapeOf.apply(handler);
            SpringDocAnnotationsUtils.resolveSchemaFromType(shape, components, null, new Annotation[0], SpecVersion.V31);
            Schema<?> schema = components.getSchemas().get(shape.getSimpleName());
            schema.addProperty("type", new StringSchema()._enum(List.of(handler.type())));
            schema.addRequiredItem("type");
            oneOfTheTypes.addOneOfItem(new Schema<>().$ref(SCHEMAS + shape.getSimpleName()));
            discriminator.mapping(handler.type(), SCHEMAS + shape.getSimpleName());
        }
        components.addSchemas(name, oneOfTheTypes.discriminator(discriminator));
    }
}
