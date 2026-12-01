package de.naduda.infrastructure.web;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Limits how often one address may call a route per minute. Generous: many phones share one Wi-Fi address. */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimit {

    /** Routes with the same action share one counter. */
    String action();

    int perMinute();
}
