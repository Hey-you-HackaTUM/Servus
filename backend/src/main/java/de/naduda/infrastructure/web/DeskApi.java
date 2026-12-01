package de.naduda.infrastructure.web;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * Marks a controller of the quest desk. Its routes are under /api/admin, and everything under that
 * address needs someone who signed in (the rule lives with the sign-in, in the identity feature).
 * The annotation puts the endpoints into the group "admin" of the API documentation and shows
 * there that they need an access token.
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Tag(name = "admin", description = "The quest desk; for people who signed in")
@SecurityRequirement(name = "access-token")
public @interface DeskApi {
}
