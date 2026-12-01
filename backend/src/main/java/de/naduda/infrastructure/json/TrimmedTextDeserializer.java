package de.naduda.infrastructure.json;

import org.springframework.boot.jackson.JacksonComponent;

import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.deser.jdk.StringDeserializer;
import tools.jackson.databind.deser.std.StdScalarDeserializer;

/**
 * Every text that arrives in a request is trimmed: "  Coffee counter " becomes "Coffee counter"
 * before validation sees it. It applies to every request type by itself, so none has to do it.
 */
@JacksonComponent
public class TrimmedTextDeserializer extends StdScalarDeserializer<String> {

    public TrimmedTextDeserializer() {
        super(String.class);
    }

    @Override
    public String deserialize(JsonParser parser, DeserializationContext context) {
        String text = StringDeserializer.instance.deserialize(parser, context);
        return text == null ? null : text.strip();
    }
}
