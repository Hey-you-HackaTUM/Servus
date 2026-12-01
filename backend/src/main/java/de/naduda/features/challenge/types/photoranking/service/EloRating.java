package de.naduda.features.challenge.types.photoranking.service;

/** Elo rating for duels. Pure calculation. */
public final class EloRating {

    private static final double K_FACTOR = 24;

    private EloRating() {
    }

    /** The points the winner takes from the loser. An upset moves more points than an expected win. */
    public static double gain(double winnerRating, double loserRating) {
        return K_FACTOR * (1 - expectedScore(winnerRating, loserRating));
    }

    /** The chance, between 0 and 1, that {@code rating} beats {@code opponent}. */
    static double expectedScore(double rating, double opponent) {
        return 1 / (1 + Math.pow(10, (opponent - rating) / 400));
    }
}
