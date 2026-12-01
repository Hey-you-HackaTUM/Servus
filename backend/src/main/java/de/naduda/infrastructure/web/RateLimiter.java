package de.naduda.infrastructure.web;

import java.time.Duration;

import org.springframework.stereotype.Component;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;

import io.github.bucket4j.Bucket;

/**
 * Limits requests per action and address. The counting is Bucket4j's; the buckets live in this
 * process's memory, so one instance of the app is assumed.
 */
@Component
public class RateLimiter {

    private static final Duration WINDOW = Duration.ofMinutes(1);

    /** A bucket nobody used for a while would be full again anyway: it is dropped, so memory doesn't grow with every address. */
    private final Cache<String, Bucket> buckets = Caffeine.newBuilder().expireAfterAccess(WINDOW.multipliedBy(5)).build();

    /** Counts one request. False if this address already used up the limit for this minute. */
    public boolean allow(String action, String address, int perMinute) {
        Bucket bucket = buckets.get(action + " " + address, key -> Bucket.builder()
                .addLimit(limit -> limit.capacity(perMinute).refillIntervally(perMinute, WINDOW))
                .build());
        return bucket.tryConsume(1);
    }

    public void reset() {
        buckets.invalidateAll();
    }
}
