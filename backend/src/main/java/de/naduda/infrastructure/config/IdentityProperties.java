package de.naduda.infrastructure.config;

import java.time.Duration;

/**
 * Settings of the sign-in (naduda.identity in application.yml).
 *
 * @param tokenSecret          signs the access tokens; empty: a new random one at every start
 * @param accessTokenLifetime  how long an access token is valid
 * @param refreshTokenLifetime how long someone stays signed in without signing in again
 * @param firstAdminEmail      the first person who may sign in, created while there are no users
 * @param firstAdminPassword   that person's password; they should change it after the first sign-in
 */
public record IdentityProperties(
        String tokenSecret,
        Duration accessTokenLifetime,
        Duration refreshTokenLifetime,
        String firstAdminEmail,
        String firstAdminPassword) {
}
