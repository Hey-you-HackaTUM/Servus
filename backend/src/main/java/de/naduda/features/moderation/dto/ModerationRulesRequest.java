package de.naduda.features.moderation.dto;

import de.naduda.features.moderation.model.ModerationMode;
import de.naduda.features.moderation.model.ModerationRules;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * @param mode     who decides: the AI in clear cases (AUTO), people with the AI's advice (SUGGEST) or people alone (MANUAL)
 * @param guidance what the challenge is about and what must be filtered, in the organizer's own words; may be empty
 */
public record ModerationRulesRequest(
        @NotNull ModerationMode mode,
        @NotNull @Size(max = ModerationRules.MAX_GUIDANCE) String guidance) {

    public ModerationRulesRequest {
        guidance = guidance == null ? null : guidance.strip();
    }
}
