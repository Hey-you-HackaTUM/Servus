package de.naduda.features.challenge.types.checkin.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;
import de.naduda.features.challenge.spi.ChallengeSettings;

/** A check-in challenge has no settings of its own: {"type": "check-in"} is all there is. */
@JsonTypeName(CheckInChallenge.TYPE)
public record CheckInSettings() implements ChallengeSettings {
}
