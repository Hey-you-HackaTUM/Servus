package de.naduda.features.identity.dto;

import java.time.Instant;

import de.naduda.features.identity.model.SignIn;

/**
 * @param accessToken      send it with every request to the quest desk's API: "Authorization: Bearer ..."
 * @param expiresAt        when the access token stops being valid, by the server's clock
 * @param expiresInSeconds how long it is valid from now; renew the sign-in shortly before, by your own clock
 * @param user             who signed in
 */
public record SignInResponse(String accessToken, Instant expiresAt, long expiresInSeconds, UserResponse user) {

    public static SignInResponse of(SignIn signIn) {
        return new SignInResponse(signIn.accessToken(), signIn.expiresAt(), signIn.lifetime().toSeconds(), UserResponse.of(signIn.user()));
    }
}
