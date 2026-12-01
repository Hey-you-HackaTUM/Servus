package de.naduda.features.identity.model;

import java.time.Instant;

/**
 * What someone gets who signed in or renewed a sign-in.
 *
 * @param accessToken  a signed token (JWT) that is sent along with every request to the quest desk's API
 * @param expiresAt    when the access token stops being valid
 * @param refreshToken what renews the sign-in once the access token has run out; goes into a cookie
 */
public record SignIn(User user, String accessToken, Instant expiresAt, String refreshToken) {
}
