package de.naduda.infrastructure.web;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springdoc.core.customizers.PropertyCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.security.SecurityScheme;
import jakarta.annotation.Nullable;

/**
 * What the API documentation (/api/docs, /api/openapi.json) says about the API as a whole. The groups
 * of endpoints and their descriptions are not listed here: each controller names its own with @Tag.
 */
@Configuration
public class ApiDocumentation {

    private static final List<String> ANSWER_SUFFIXES = List.of("Response", "Results", "Result");

    @Bean
    public OpenAPI apiDescription() {
        return new OpenAPI()
                .info(new Info().title("Na?DuDa! API").version("1").description("""
                        Small public challenges that make people smile. Every challenge has a type \
                        (check-in, text-answer, poll, photo-ranking). Reading a challenge and its results \
                        works the same for every type; what people do in a challenge is an endpoint of its type. \
                        The quest desk's endpoints (/api/admin) need an access token: sign in at \
                        /api/identity/sign-in and send the token as "Authorization: Bearer <token>"."""))
                .components(new Components().addSecuritySchemes("access-token",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }

    /**
     * A field marked @Nullable that holds another object is documented as "that object or null". For plain
     * values (texts, numbers, dates) the documentation generator does this by itself.
     */
    @Bean
    public PropertyCustomizer nullableObjects() {
        return (property, type) -> {
            boolean nullable = type.getCtxAnnotations() != null
                    && Arrays.stream(type.getCtxAnnotations()).anyMatch(annotation -> annotation.annotationType() == Nullable.class);
            if (!nullable || property.get$ref() == null) {
                return property;
            }
            return new Schema<>().anyOf(List.of(new Schema<>().$ref(property.get$ref()), new Schema<>().types(Set.of("null"))));
        };
    }

    /**
     * Validation matches a pattern against the whole text; the API description's "pattern" would also
     * accept a text that only contains a match. So patterns are written there with both ends fixed.
     */
    @Bean
    @Order(3)
    @SuppressWarnings({ "rawtypes", "unchecked" })
    public OpenApiCustomizer wholeTextPatterns() {
        return api -> api.getComponents().getSchemas().values().stream()
                .filter(schema -> schema.getProperties() != null)
                .flatMap(schema -> ((Map<String, Schema>) schema.getProperties()).values().stream())
                .filter(property -> property.getPattern() != null && !property.getPattern().startsWith("^"))
                .forEach(property -> property.setPattern("^(?:" + property.getPattern() + ")$"));
    }

    /**
     * An answer of the API always carries all its fields (a missing value is null, not left out), so
     * the documentation marks them as required. Clients generated from it then need no "is it there?" checks.
     * Schemas are sorted by name, so the exported file does not change with the order they were found in.
     */
    @Bean
    @Order(2)
    public OpenApiCustomizer answersCarryAllTheirFields() {
        return api -> {
            Map<String, Schema<?>> schemas = new TreeMap<>();
            api.getComponents().getSchemas().forEach(schemas::put);
            schemas.forEach((name, schema) -> {
                if (ANSWER_SUFFIXES.stream().anyMatch(name::endsWith) && schema.getProperties() != null) {
                    schema.setRequired(schema.getProperties().keySet().stream().sorted().toList());
                }
            });
            api.getComponents().setSchemas(new TreeMap<>(schemas));
        };
    }
}
