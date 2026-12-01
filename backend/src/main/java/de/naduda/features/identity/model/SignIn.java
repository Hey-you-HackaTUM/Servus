package de.naduda.features.identity.model;

import java.time.Duration;
import java.time.Instant;

/**
 * What someone gets who signed in or renewed a sign-in.
 *
 * @param accessToken  a signed token (JWT) that is sent along with every request to the quest desk's API
 * @param expiresAt    when the access token stops being valid, by the server's clock
 * @param lifetime     how long the access token is valid from the moment it was made
 * @param refreshToken what renews the sign-in once the access token has run out; goes into a cookie
 */
public record SignIn(User user, String accessToken, Instant expiresAt, Duration lifetime, String refreshToken) {
}
