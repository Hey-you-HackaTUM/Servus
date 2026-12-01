package de.naduda.infrastructure.config;

import java.nio.file.Path;

import org.springframework.boot.context.properties.ConfigurationPropertiesBinding;
import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/**
 * Reads a folder setting as a plain path of the file system. Without it Spring first tries to find
 * the text as a resource of the web app, which fails for a path that leads upwards (../frontend/dist).
 */
@Component
@ConfigurationPropertiesBinding
public class PlainPathConverter implements Converter<String, Path> {

    @Override
    public Path convert(String folder) {
        return Path.of(folder);
    }
}
