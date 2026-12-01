package de.naduda.features.challenge.types.checkin;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;

import de.naduda.features.challenge.types.checkin.service.HourlyChart;

class HourlyChartTest {

    private static final Instant START = Instant.parse("2026-11-27T17:00:00Z");
    private static final Instant END = START.plus(Duration.ofHours(5));

    @Test
    void oneBarPerHourSinceTheStart() {
        Instant now = START.plus(Duration.ofHours(2)).plusMillis(5);
        List<Instant> times = List.of(START, START.plusMillis(1), START.plus(Duration.ofHours(1)), now);

        assertThat(HourlyChart.perHour(times, START, END, now)).containsExactly(2, 1, 1);
    }

    @Test
    void thereIsAlwaysOneBar() {
        assertThat(HourlyChart.perHour(List.of(), START, END, START.minus(Duration.ofHours(1)))).containsExactly(0);
    }

    @Test
    void whatHappensOutsideThePeriodLandsInTheFirstOrLastBar() {
        Instant after = END.plus(Duration.ofHours(3));
        List<Instant> times = List.of(START.minusMillis(1), END, after);

        assertThat(HourlyChart.perHour(times, START, END, after)).containsExactly(1, 0, 0, 0, 2);
    }

    @Test
    void withoutAnEndTheChartGrowsWithTheClock() {
        Instant now = START.plus(Duration.ofHours(7));

        assertThat(HourlyChart.perHour(List.of(now), START, null, now)).hasSize(8).endsWith(1);
    }
}
