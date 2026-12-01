package de.naduda.features.moderation.dto;

import java.util.List;

/**
 * The review of one challenge.
 *
 * @param items everything submitted to the challenge, newest first
 */
public record ModerationOverviewResponse(AiStatusResponse ai, ModerationRulesResponse rules, List<ModerationItemResponse> items) {
}
