package de.naduda.infrastructure.config;

/**
 * Settings of the AI check (naduda.moderation in application.yml).
 *
 * @param apiKey the key for the AI service; without one, people review every submission
 * @param model  the model that judges
 */
public record ModerationProperties(String apiKey, String model) {
}
