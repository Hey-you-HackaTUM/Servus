package de.naduda.features.challenge.types.photoranking.dto;

import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.challenge.types.photoranking.model.WilsonScore;

/**
 * A photo as everyone sees it. Its title stays with the team.
 *
 * @param src   address of the picture
 * @param score 0 to 100, what the ranking goes by
 */
public record PhotoResponse(Long id, String src, int score, int wins, int duels) {

    public static PhotoResponse of(Photo photo) {
        return new PhotoResponse(photo.getId(), Photo.PICTURE_ADDRESS + photo.getFile(),
                WilsonScore.percent(photo.getWins(), photo.getDuels()), photo.getWins(), photo.getDuels());
    }
}
