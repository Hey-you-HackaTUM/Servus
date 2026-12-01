package de.naduda.features.challenge.types.checkin.dto;

import de.naduda.features.challenge.spi.ChallengeSettings;

/** A check-in challenge has no settings of its own: {"type": "check-in"} is all there is. */
public record CheckInSettings() implements ChallengeSettings {
}
