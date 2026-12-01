package de.naduda.features.challenge.types.checkin.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeType;
import de.naduda.features.challenge.types.checkin.dto.CheckInResults;
import de.naduda.features.challenge.types.checkin.dto.CheckInSettings;
import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;
import lombok.RequiredArgsConstructor;

/** Makes "check-in" a challenge type of the engine. */
@Component
@RequiredArgsConstructor
public class CheckInType extends ChallengeType<CheckInChallenge, CheckInSettings, CheckInResults> {

    private final CheckInService checkInService;

    @Override
    protected CheckInChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new CheckInChallenge(slug, title, instruction, createdAt);
    }

    @Override
    protected void applySettings(CheckInChallenge challenge, CheckInSettings settings) {
        // a check-in has no settings of its own
    }

    @Override
    protected CheckInSettings settingsOf(CheckInChallenge challenge) {
        return new CheckInSettings();
    }

    @Override
    protected CheckInResults resultsOf(CheckInChallenge challenge) {
        return checkInService.resultsOf(challenge);
    }
}
