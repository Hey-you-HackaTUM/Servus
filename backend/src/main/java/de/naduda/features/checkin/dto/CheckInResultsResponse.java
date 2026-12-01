package de.naduda.features.checkin.dto;

import java.time.Instant;
import java.util.List;

/**
 * @param total all check-ins of the challenge
 * @param since the start of the first hour bar
 * @param hours check-ins per hour from {@code since} until now, oldest first, never empty
 */
public record CheckInResultsResponse(long total, Instant since, List<Integer> hours) {
}
