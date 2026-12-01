package de.naduda.features.challenge.types.checkin.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import de.naduda.features.challenge.spi.ChallengeSettings;
import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

/**
 * @param amount how much one tap counts: 1 for a coffee, 24 for a staircase with 24 steps; left out
 *               when creating, a tap counts 1. Taps that were counted before a change keep their amount.
 * @param unit   what is counted, in the plural ("coffees", "steps"); may be empty
 */
@JsonTypeName(CheckInChallenge.TYPE)
public record CheckInSettings(
        @Min(1) @Max(CheckInChallenge.MAX_AMOUNT) Integer amount,
        @Size(max = CheckInChallenge.MAX_UNIT) String unit) implements ChallengeSettings {
}
