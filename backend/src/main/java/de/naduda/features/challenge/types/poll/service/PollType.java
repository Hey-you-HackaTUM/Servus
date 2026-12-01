package de.naduda.features.challenge.types.poll.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.spi.ChallengeTypeHandler;
import de.naduda.features.challenge.types.poll.dto.PollResults;
import de.naduda.features.challenge.types.poll.dto.PollSettings;
import de.naduda.features.challenge.types.poll.model.PollChallenge;
import lombok.RequiredArgsConstructor;

/** Makes "poll" a challenge type of the engine. */
@Component
@RequiredArgsConstructor
public class PollType implements ChallengeTypeHandler<PollChallenge, PollSettings> {

    private final PollService pollService;

    @Override
    public String type() {
        return PollChallenge.TYPE;
    }

    @Override
    public Class<PollChallenge> challengeClass() {
        return PollChallenge.class;
    }

    @Override
    public Class<PollSettings> settingsClass() {
        return PollSettings.class;
    }

    @Override
    public Class<? extends ChallengeResults> resultsClass() {
        return PollResults.class;
    }

    @Override
    public PollChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new PollChallenge(slug, title, instruction, createdAt);
    }

    @Override
    public void applySettings(PollChallenge challenge, PollSettings settings) {
        pollService.applySettings(challenge, settings);
    }

    @Override
    public PollSettings settingsOf(PollChallenge challenge) {
        return pollService.settingsOf(challenge);
    }

    @Override
    public ChallengeResults resultsOf(PollChallenge challenge) {
        return pollService.resultsOf(challenge);
    }
}
