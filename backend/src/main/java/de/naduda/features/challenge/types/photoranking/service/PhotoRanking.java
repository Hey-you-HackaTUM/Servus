package de.naduda.features.challenge.types.photoranking.service;

import java.util.Collection;
import java.util.Comparator;
import java.util.List;

import de.naduda.features.challenge.types.photoranking.model.Photo;

/** The order of the photos of a challenge. Pure calculation on what is given. */
public final class PhotoRanking {

    private static final Comparator<Photo> BEST_FIRST = Comparator
            .comparingDouble((Photo photo) -> -WilsonScore.of(photo.getWins(), photo.getDuels()))
            .thenComparing(photo -> -photo.getDuels())
            .thenComparing(Photo::getId);

    private PhotoRanking() {
    }

    /** Best first; on a tie the photo with more duels, then the older one. */
    public static List<Photo> bestFirst(Collection<Photo> photos) {
        return photos.stream().sorted(BEST_FIRST).toList();
    }

    /**
     * How many places the winner moves up when it beats the loser. A place is the number of photos
     * with a higher score, so photos with the same score share a place.
     */
    public static int placesGained(Collection<Photo> standings, Photo winner, Photo loser) {
        double winnerBefore = WilsonScore.of(winner.getWins(), winner.getDuels());
        double winnerAfter = WilsonScore.of(winner.getWins() + 1, winner.getDuels() + 1);
        double loserAfter = WilsonScore.of(loser.getWins(), loser.getDuels() + 1);
        long before = standings.stream()
                .filter(photo -> WilsonScore.of(photo.getWins(), photo.getDuels()) > winnerBefore).count();
        long after = standings.stream().filter(photo -> photo != winner)
                .filter(photo -> (photo == loser ? loserAfter : WilsonScore.of(photo.getWins(), photo.getDuels())) > winnerAfter)
                .count();
        return (int) Math.max(before - after, 0);
    }
}
