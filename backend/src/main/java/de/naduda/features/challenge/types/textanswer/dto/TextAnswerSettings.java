package de.naduda.features.challenge.types.textanswer.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import de.naduda.features.challenge.types.textanswer.model.TextAnswerChallenge;
import de.naduda.features.challenge.spi.ChallengeSettings;

/**
 * A text-answer challenge has no settings of its own: {"type": "text-answer"} is all there is.
 * How its answers are reviewed is set in the challenge's moderation rules.
 */
@JsonTypeName(TextAnswerChallenge.TYPE)
public record TextAnswerSettings() implements ChallengeSettings {
}
