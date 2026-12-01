package de.naduda.features.challenge.types.photoranking.dto;

import java.time.Instant;

import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.challenge.types.photoranking.model.WilsonScore;
import de.naduda.infrastructure.media.PictureStorage;
import de.naduda.shared.model.SubmissionStatus;

/**
 * A photo as the quest desk sees it, whatever its status.
 *
 * @param rating the Elo rating, rounded to one decimal
 */
public record AdminPhotoResponse(
        Long id,
        String src,
        String title,
        SubmissionStatus status,
        int score,
        int wins,
        int duels,
        double rating,
        Instant createdAt) {

    public static AdminPhotoResponse of(Photo photo) {
        return new AdminPhotoResponse(
                photo.getId(),
                PictureStorage.DESK_ADDRESS + photo.getFile(),
                photo.getTitle(),
                photo.getStatus(),
                WilsonScore.percent(photo.getWins(), photo.getDuels()),
                photo.getWins(),
                photo.getDuels(),
                Math.round(photo.getRating() * 10) / 10.0,
                photo.getCreatedAt());
    }
}
