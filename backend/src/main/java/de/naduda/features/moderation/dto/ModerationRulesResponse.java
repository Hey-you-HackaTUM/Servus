package de.naduda.features.moderation.dto;

import de.naduda.features.moderation.model.ModerationMode;
import de.naduda.features.moderation.model.ModerationRules;

/** @param guidance the organizer's description of the challenge and of what must be filtered */
public record ModerationRulesResponse(ModerationMode mode, String guidance) {

    public static ModerationRulesResponse of(ModerationRules rules) {
        return new ModerationRulesResponse(rules.getMode(), rules.getGuidance());
    }
}
