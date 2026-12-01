package de.naduda.features.challenge.types.poll.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeType;
import de.naduda.features.challenge.types.poll.dto.PollResults;
import de.naduda.features.challenge.types.poll.dto.PollSettings;
import de.naduda.features.challenge.types.poll.model.PollChallenge;
import lombok.RequiredArgsConstructor;

/** Makes "poll" a challenge type of the engine. */
@Component
@RequiredArgsConstructor
public class PollType extends ChallengeType<PollChallenge, PollSettings, PollResults> {

    private final PollService pollService;

    @Override
    protected PollChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new PollChallenge(slug, title, instruction, createdAt);
    }

    @Override
    protected void applySettings(PollChallenge challenge, PollSettings settings) {
        pollService.applySettings(challenge, settings);
    }

    @Override
    protected PollSettings settingsOf(PollChallenge challenge) {
        return pollService.settingsOf(challenge);
    }

    @Override
    protected PollResults resultsOf(PollChallenge challenge) {
        return pollService.resultsOf(challenge);
    }
}
