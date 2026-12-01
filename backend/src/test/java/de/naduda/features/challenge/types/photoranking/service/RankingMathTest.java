package de.naduda.features.challenge.types.photoranking.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import org.junit.jupiter.api.Test;

class RankingMathTest {

    @Test
    void fewDuelsMeanALowScoreManyDuelsMakeItCount() {
        assertThat(WilsonScore.percent(0, 0)).isZero();
        assertThat(WilsonScore.percent(2, 2)).isEqualTo(34);
        assertThat(WilsonScore.percent(30, 40)).isEqualTo(60);
        assertThat(WilsonScore.percent(0, 5)).isZero();
        assertThat(WilsonScore.of(1, 1)).isGreaterThan(WilsonScore.of(1, 2));
    }

    @Test
    void anUpsetMovesMoreRatingPointsThanAnExpectedWin() {
        assertThat(EloRating.gain(1000, 1000)).isCloseTo(12, within(1e-9));
        assertThat(EloRating.gain(1000, 1400)).isCloseTo(24 * (10.0 / 11), within(1e-9));
        assertThat(EloRating.gain(1400, 1000)).isCloseTo(24 * (1.0 / 11), within(1e-9));
    }
}
