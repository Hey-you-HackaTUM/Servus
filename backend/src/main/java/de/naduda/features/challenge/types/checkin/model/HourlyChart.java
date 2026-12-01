package de.naduda.features.challenge.types.checkin.model;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Turns check-ins into one bar per hour. Pure calculation. */
public final class HourlyChart {

    private HourlyChart() {
    }

    /**
     * What was counted in every hour from {@code start} until {@code now}, at most until
     * {@code end} (null: no end). What happened before the start or after the end lands in the
     * first or last bar.
     */
    public static List<Long> perHour(List<CheckIn> checkIns, Instant start, Instant end, Instant now) {
        Instant lastMoment = end != null && !now.isBefore(end) ? end.minusMillis(1) : now;
        int last = Math.max(hourOf(lastMoment, start), 0);
        List<Long> hours = new ArrayList<>(Collections.nCopies(last + 1, 0L));
        for (CheckIn checkIn : checkIns) {
            int hour = Math.min(Math.max(hourOf(checkIn.getCreatedAt(), start), 0), last);
            hours.set(hour, hours.get(hour) + checkIn.getAmount());
        }
        return hours;
    }

    private static int hourOf(Instant time, Instant start) {
        return (int) Math.floorDiv(Duration.between(start, time).toMillis(), Duration.ofHours(1).toMillis());
    }
}
