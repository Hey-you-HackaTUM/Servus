package de.naduda.features.challenge.types.checkin.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;

class HourlyChartTest {

    private static final Instant START = Instant.parse("2026-11-27T17:00:00Z");
    private static final Instant END = START.plus(Duration.ofHours(5));

    @Test
    void oneBarPerHourSinceTheStart() {
        Instant now = START.plus(Duration.ofHours(2)).plusMillis(5);
        List<CheckIn> taps = taps(1, START, START.plusMillis(1), START.plus(Duration.ofHours(1)), now);

        assertThat(HourlyChart.perHour(taps, START, END, now)).containsExactly(2L, 1L, 1L);
    }

    @Test
    void thereIsAlwaysOneBar() {
        assertThat(HourlyChart.perHour(List.of(), START, END, START.minus(Duration.ofHours(1)))).containsExactly(0L);
    }

    @Test
    void whatHappensOutsideThePeriodLandsInTheFirstOrLastBar() {
        Instant after = END.plus(Duration.ofHours(3));
        List<CheckIn> taps = taps(1, START.minusMillis(1), END, after);

        assertThat(HourlyChart.perHour(taps, START, END, after)).containsExactly(1L, 0L, 0L, 0L, 2L);
    }

    @Test
    void withoutAnEndTheChartGrowsWithTheClock() {
        Instant now = START.plus(Duration.ofHours(7));

        assertThat(HourlyChart.perHour(taps(1, now), START, null, now)).hasSize(8).endsWith(1L);
    }

    @Test
    void aBarAddsUpWhatTheTapsCounted() {
        Instant now = START.plus(Duration.ofMinutes(90));
        List<CheckIn> stairs = taps(24, START, START.plusSeconds(60), START.plus(Duration.ofHours(1)));

        assertThat(HourlyChart.perHour(stairs, START, null, now)).containsExactly(48L, 24L);
    }

    private static List<CheckIn> taps(int amount, Instant... times) {
        return Arrays.stream(times).map(time -> new CheckIn(1L, amount, time)).toList();
    }
}
