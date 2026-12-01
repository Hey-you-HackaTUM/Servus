package de.naduda.infrastructure.web;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

/**
 * Marks a controller of the quest desk. It only exists in the admin app (naduda.admin-api=true); in the
 * public app its routes are not registered at all, so they cannot be reached from the internet.
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@ConditionalOnProperty(name = "naduda.admin-api", havingValue = "true")
public @interface AdminOnly {
}
