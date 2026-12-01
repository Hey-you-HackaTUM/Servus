package de.naduda.features.challenge.types.photoranking.service;

/**
 * How photos are ranked: by Wilson score, the usual way to rank by a share when some items have far
 * fewer votes than others. It is the lower bound of the 95 % confidence interval of the share of
 * duels won: the win share one can be fairly sure of. Few duels mean a low score (2 of 2 = 34),
 * many duels make it count (30 of 40 = 60). Pure calculation.
 */
public final class WilsonScore {

    /** 95 % confidence. */
    private static final double Z = 1.96;

    private WilsonScore() {
    }

    /** Between 0 and 1; 0 without duels. */
    public static double of(int wins, int duels) {
        if (duels == 0) {
            return 0;
        }
        double share = (double) wins / duels;
        double z2 = Z * Z;
        double spread = Z * Math.sqrt(share * (1 - share) / duels + z2 / (4.0 * duels * duels));
        return (share + z2 / (2.0 * duels) - spread) / (1 + z2 / duels);
    }

    /** 0 to 100, the number people see next to a photo. */
    public static int percent(int wins, int duels) {
        return (int) Math.round(of(wins, duels) * 100);
    }
}
