package de.naduda.features.challenge.types.poll.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import java.util.List;

import de.naduda.features.challenge.types.poll.model.PollChallenge;
import de.naduda.features.challenge.spi.ChallengeResults;

/**
 * @param total   all votes of the poll
 * @param options every option with its votes, in the order the options are shown
 */
@JsonTypeName(PollChallenge.TYPE)
public record PollResults(long total, List<PollOptionResult> options) implements ChallengeResults {
}
