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

import de.naduda.features.challenge.spi.ChallengeType;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.SpecVersion;
import io.swagger.v3.oas.models.media.Discriminator;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.media.StringSchema;

/**
 * Describes in the API documentation what the JSON mapper does at run time: "settings" and "results"
 * of a challenge are one of several shapes, told apart by "type". The shapes come from the challenge types,
 * so a new challenge type appears in the documentation (and in generated clients) by itself.
 */
@Configuration
public class ChallengeTypeApiDocumentation {

    private static final String SCHEMAS = "#/components/schemas/";

    @Bean
    @Order(1)
    public OpenApiCustomizer challengeTypeSchemas(List<ChallengeType<?, ?, ?>> types) {
        List<ChallengeType<?, ?, ?>> byName = types.stream()
                .sorted(Comparator.comparing((ChallengeType<?, ?, ?> type) -> type.name())).toList();
        return api -> {
            describe(api.getComponents(), "ChallengeSettings", byName, ChallengeType::settingsClass);
            describe(api.getComponents(), "ChallengeResults", byName, ChallengeType::resultsClass);
        };
    }

    /** Replaces the schema of the common interface by "one of the types' schemas", each with its own value of "type". */
    private static void describe(Components components, String name, List<ChallengeType<?, ?, ?>> types,
            Function<ChallengeType<?, ?, ?>, Class<?>> shapeOf) {
        Schema<Object> oneOfTheTypes = new Schema<>();
        Discriminator discriminator = new Discriminator().propertyName("type");
        for (ChallengeType<?, ?, ?> type : types) {
            Class<?> shape = shapeOf.apply(type);
            SpringDocAnnotationsUtils.resolveSchemaFromType(shape, components, null, new Annotation[0], SpecVersion.V31);
            Schema<?> schema = components.getSchemas().get(shape.getSimpleName());
            schema.addProperty("type", new StringSchema()._enum(List.of(type.name())));
            schema.addRequiredItem("type");
            oneOfTheTypes.addOneOfItem(new Schema<>().$ref(SCHEMAS + shape.getSimpleName()));
            discriminator.mapping(type.name(), SCHEMAS + shape.getSimpleName());
        }
        components.addSchemas(name, oneOfTheTypes.discriminator(discriminator));
    }
}
