package de.naduda.features.challenge.types.textanswer.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.spi.ChallengeTypeHandler;
import de.naduda.features.challenge.types.textanswer.dto.TextAnswerResults;
import de.naduda.features.challenge.types.textanswer.dto.TextAnswerSettings;
import de.naduda.features.challenge.types.textanswer.model.TextAnswerChallenge;
import lombok.RequiredArgsConstructor;

/** Makes "text-answer" a challenge type of the engine. */
@Component
@RequiredArgsConstructor
public class TextAnswerType implements ChallengeTypeHandler<TextAnswerChallenge, TextAnswerSettings> {

    private final TextAnswerService textAnswerService;

    @Override
    public String type() {
        return TextAnswerChallenge.TYPE;
    }

    @Override
    public Class<TextAnswerChallenge> challengeClass() {
        return TextAnswerChallenge.class;
    }

    @Override
    public Class<TextAnswerSettings> settingsClass() {
        return TextAnswerSettings.class;
    }

    @Override
    public Class<? extends ChallengeResults> resultsClass() {
        return TextAnswerResults.class;
    }

    @Override
    public TextAnswerChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new TextAnswerChallenge(slug, title, instruction, createdAt);
    }

    @Override
    public void applySettings(TextAnswerChallenge challenge, TextAnswerSettings settings) {
        // a text-answer challenge has no settings of its own
    }

    @Override
    public TextAnswerSettings settingsOf(TextAnswerChallenge challenge) {
        return new TextAnswerSettings();
    }

    @Override
    public ChallengeResults resultsOf(TextAnswerChallenge challenge) {
        return textAnswerService.resultsOf(challenge);
    }

    @Override
    public void deleting(TextAnswerChallenge challenge) {
        textAnswerService.forgetReviews(challenge);
    }
}
