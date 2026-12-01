package de.naduda.features.challenge.types.checkin.service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Turns timestamps into one bar per hour. Pure calculation. */
public final class HourlyChart {

    private HourlyChart() {
    }

    /**
     * One bar per hour from {@code start} until {@code now}, at most until {@code end} (null: no end).
     * What happened before the start or after the end lands in the first or last bar.
     */
    public static List<Integer> perHour(List<Instant> times, Instant start, Instant end, Instant now) {
        Instant lastMoment = end != null && !now.isBefore(end) ? end.minusMillis(1) : now;
        int last = Math.max(hourOf(lastMoment, start), 0);
        List<Integer> hours = new ArrayList<>(Collections.nCopies(last + 1, 0));
        for (Instant time : times) {
            int hour = Math.min(Math.max(hourOf(time, start), 0), last);
            hours.set(hour, hours.get(hour) + 1);
        }
        return hours;
    }

    private static int hourOf(Instant time, Instant start) {
        return (int) Math.floorDiv(Duration.between(start, time).toMillis(), Duration.ofHours(1).toMillis());
    }
}
