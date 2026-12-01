package de.naduda.infrastructure.web;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import org.springframework.security.core.annotation.AuthenticationPrincipal;

/**
 * On a String parameter of a controller method: the name of the person who signed in, taken from
 * their access token. For histories that say who did something.
 */
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
@AuthenticationPrincipal(expression = "claims['" + SignedInName.CLAIM + "']")
public @interface SignedInName {

    /** The claim of the access token that carries the name. */
    String CLAIM = "name";
}
