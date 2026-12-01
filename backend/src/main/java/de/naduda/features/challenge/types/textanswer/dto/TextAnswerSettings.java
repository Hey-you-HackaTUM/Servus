package de.naduda.features.challenge.types.textanswer.dto;

import de.naduda.features.challenge.spi.ChallengeSettings;

/**
 * A text-answer challenge has no settings of its own: {"type": "text-answer"} is all there is.
 * How its answers are reviewed is set in the challenge's moderation rules.
 */
public record TextAnswerSettings() implements ChallengeSettings {
}
