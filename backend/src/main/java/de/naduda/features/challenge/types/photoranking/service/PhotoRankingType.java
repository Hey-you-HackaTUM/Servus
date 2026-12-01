package de.naduda.features.challenge.types.photoranking.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeResults;
import de.naduda.features.challenge.spi.ChallengeTypeHandler;
import de.naduda.features.challenge.types.photoranking.dto.PhotoRankingResults;
import de.naduda.features.challenge.types.photoranking.dto.PhotoRankingSettings;
import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;
import lombok.RequiredArgsConstructor;

/** Makes "photo-ranking" a challenge type of the engine. */
@Component
@RequiredArgsConstructor
public class PhotoRankingType implements ChallengeTypeHandler<PhotoRankingChallenge, PhotoRankingSettings> {

    private final PhotoService photoService;

    @Override
    public String type() {
        return PhotoRankingChallenge.TYPE;
    }

    @Override
    public Class<PhotoRankingChallenge> challengeClass() {
        return PhotoRankingChallenge.class;
    }

    @Override
    public Class<PhotoRankingSettings> settingsClass() {
        return PhotoRankingSettings.class;
    }

    @Override
    public Class<? extends ChallengeResults> resultsClass() {
        return PhotoRankingResults.class;
    }

    @Override
    public PhotoRankingChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new PhotoRankingChallenge(slug, title, instruction, createdAt);
    }

    @Override
    public void applySettings(PhotoRankingChallenge challenge, PhotoRankingSettings settings) {
        if (settings.uploadsOpen() != null) {
            challenge.setUploadsOpen(settings.uploadsOpen());
        }
    }

    @Override
    public PhotoRankingSettings settingsOf(PhotoRankingChallenge challenge) {
        return new PhotoRankingSettings(challenge.getUploadsOpen());
    }

    @Override
    public ChallengeResults resultsOf(PhotoRankingChallenge challenge) {
        return photoService.resultsOf(challenge);
    }

    @Override
    public void deleting(PhotoRankingChallenge challenge) {
        photoService.removeAllOf(challenge);
    }
}
