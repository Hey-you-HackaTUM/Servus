package de.naduda.infrastructure.web;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * Marks a controller of the quest desk. It only exists in the admin app (naduda.admin-api=true); in the
 * public app its routes are not registered at all, so they cannot be reached from the internet. In
 * the API documentation its endpoints appear in the group "admin".
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@ConditionalOnProperty(name = "naduda.admin-api", havingValue = "true")
@Tag(name = "admin", description = "The quest desk; only in the admin app")
public @interface AdminOnly {
}
