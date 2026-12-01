package de.naduda.features.challenge.types.checkin.dto;

import java.time.Instant;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonTypeName;

import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;

/**
 * @param total    everything counted so far: the sum of what every tap counted
 * @param checkIns how many taps there were
 * @param since    the start of the first hour bar
 * @param hours    what was counted per hour from {@code since} until now, oldest first, never empty
 */
@JsonTypeName(CheckInChallenge.TYPE)
public record CheckInResults(long total, long checkIns, Instant since, List<Long> hours) implements ChallengeResults {
}
