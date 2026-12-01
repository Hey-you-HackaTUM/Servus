package de.naduda.infrastructure.config;

import java.nio.file.Path;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** The app's own settings (application.yml, overridden by environment variables such as NADUDA_PUBLIC_URL). */
@ConfigurationProperties(prefix = "naduda")
public record NadudaProperties(
        boolean adminApi,
        String publicUrl,
        Path dataDir,
        Path frontendDir,
        Moderation moderation) {

    public record Moderation(String apiKey, String model, boolean workerEnabled) {
    }
}
