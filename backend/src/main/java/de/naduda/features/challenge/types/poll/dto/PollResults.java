package de.naduda.features.challenge.types.poll.dto;

import java.util.List;

import de.naduda.features.challenge.spi.ChallengeResults;

/**
 * @param total   all votes of the poll
 * @param options every option with its votes, in the order the options are shown
 */
public record PollResults(long total, List<PollOptionResult> options) implements ChallengeResults {
}
