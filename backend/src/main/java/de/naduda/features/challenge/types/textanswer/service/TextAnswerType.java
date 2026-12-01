package de.naduda.features.challenge.types.textanswer.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeType;
import de.naduda.features.challenge.types.textanswer.dto.TextAnswerResults;
import de.naduda.features.challenge.types.textanswer.dto.TextAnswerSettings;
import de.naduda.features.challenge.types.textanswer.model.TextAnswerChallenge;
import lombok.RequiredArgsConstructor;

/** Makes "text-answer" a challenge type of the engine. */
@Component
@RequiredArgsConstructor
public class TextAnswerType extends ChallengeType<TextAnswerChallenge, TextAnswerSettings, TextAnswerResults> {

    private final TextAnswerService textAnswerService;

    @Override
    protected TextAnswerChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new TextAnswerChallenge(slug, title, instruction, createdAt);
    }

    @Override
    protected void applySettings(TextAnswerChallenge challenge, TextAnswerSettings settings) {
        // a text-answer challenge has no settings of its own
    }

    @Override
    protected TextAnswerSettings settingsOf(TextAnswerChallenge challenge) {
        return new TextAnswerSettings();
    }

    @Override
    protected TextAnswerResults resultsOf(TextAnswerChallenge challenge) {
        return textAnswerService.resultsOf(challenge);
    }

    @Override
    protected void deleting(TextAnswerChallenge challenge) {
        textAnswerService.forgetReviews(challenge);
    }
}
