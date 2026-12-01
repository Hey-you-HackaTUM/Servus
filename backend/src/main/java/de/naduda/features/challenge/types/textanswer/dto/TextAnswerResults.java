package de.naduda.features.challenge.types.textanswer.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import java.util.List;

import de.naduda.features.challenge.types.textanswer.model.TextAnswerChallenge;
import de.naduda.features.challenge.spi.ChallengeResults;

/**
 * @param total   all approved answers of the challenge
 * @param answers the approved answers to show, the most recently approved first
 */
@JsonTypeName(TextAnswerChallenge.TYPE)
public record TextAnswerResults(long total, List<TextAnswerResponse> answers) implements ChallengeResults {
}
