package de.naduda.features.challenge.types.checkin.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import java.time.Instant;
import java.util.List;

import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;
import de.naduda.features.challenge.spi.ChallengeResults;

/**
 * @param total all check-ins of the challenge
 * @param since the start of the first hour bar
 * @param hours check-ins per hour from {@code since} until now, oldest first, never empty
 */
@JsonTypeName(CheckInChallenge.TYPE)
public record CheckInResults(long total, Instant since, List<Integer> hours) implements ChallengeResults {
}
