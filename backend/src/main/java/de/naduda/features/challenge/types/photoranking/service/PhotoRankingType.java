package de.naduda.features.challenge.types.photoranking.service;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.spi.ChallengeType;
import de.naduda.features.challenge.types.photoranking.dto.PhotoRankingResults;
import de.naduda.features.challenge.types.photoranking.dto.PhotoRankingSettings;
import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;
import lombok.RequiredArgsConstructor;

/** Makes "photo-ranking" a challenge type of the engine. */
@Component
@RequiredArgsConstructor
public class PhotoRankingType extends ChallengeType<PhotoRankingChallenge, PhotoRankingSettings, PhotoRankingResults> {

    private final PhotoService photoService;

    @Override
    protected PhotoRankingChallenge newChallenge(String slug, String title, String instruction, Instant createdAt) {
        return new PhotoRankingChallenge(slug, title, instruction, createdAt);
    }

    @Override
    protected void applySettings(PhotoRankingChallenge challenge, PhotoRankingSettings settings) {
        if (settings.uploadsOpen() != null) {
            challenge.setUploadsOpen(settings.uploadsOpen());
        }
    }

    @Override
    protected PhotoRankingSettings settingsOf(PhotoRankingChallenge challenge) {
        return new PhotoRankingSettings(challenge.getUploadsOpen());
    }

    @Override
    protected PhotoRankingResults resultsOf(PhotoRankingChallenge challenge) {
        return photoService.resultsOf(challenge);
    }

    @Override
    protected void deleting(PhotoRankingChallenge challenge) {
        photoService.removeAllOf(challenge);
    }
}
