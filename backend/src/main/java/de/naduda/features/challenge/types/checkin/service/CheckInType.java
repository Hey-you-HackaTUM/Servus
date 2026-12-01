package de.naduda.features.challenge.types.checkin.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.spi.ChallengeTypeHandler;
import de.naduda.features.challenge.types.checkin.dto.CheckInResults;
import de.naduda.features.challenge.types.checkin.dto.CheckInSettings;
import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;

/** Makes "check-in" a challenge type of the engine. */
@Component
public class CheckInType implements ChallengeTypeHandler<CheckInChallenge, CheckInSettings> {

    private final CheckInService checkInService;

    public CheckInType(CheckInService checkInService) {
        this.checkInService = checkInService;
    }

    @Override
    public String type() {
        return CheckInChallenge.TYPE;
    }

    @Override
    public Class<CheckInChallenge> challengeClass() {
        return CheckInChallenge.class;
    }

    @Override
    public Class<CheckInSettings> settingsClass() {
        return CheckInSettings.class;
    }

    @Override
    public Class<? extends ChallengeResults> resultsClass() {
        return CheckInResults.class;
    }

    @Override
    public CheckInChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new CheckInChallenge(slug, title, instruction, createdAt);
    }

    @Override
    public void applySettings(CheckInChallenge challenge, CheckInSettings settings) {
        // a check-in has no settings of its own
    }

    @Override
    public CheckInSettings settingsOf(CheckInChallenge challenge) {
        return new CheckInSettings();
    }

    @Override
    public ChallengeResults resultsOf(CheckInChallenge challenge) {
        return checkInService.resultsOf(challenge);
    }
}
