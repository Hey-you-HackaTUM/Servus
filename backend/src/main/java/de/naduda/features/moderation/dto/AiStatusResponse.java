package de.naduda.features.moderation.dto;

/**
 * @param enabled false: no API key is set up, so people review everything in every challenge
 * @param model   the model that judges, for the desk's footnote
 */
public record AiStatusResponse(boolean enabled, String model) {
}
