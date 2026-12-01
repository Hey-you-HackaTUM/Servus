package de.naduda.features.identity.dto;

import java.time.Instant;

import de.naduda.features.identity.model.SignIn;

/**
 * @param accessToken send it with every request to the quest desk's API: "Authorization: Bearer ..."
 * @param expiresAt   when the access token stops being valid; renew the sign-in shortly before
 * @param user        who signed in
 */
public record SignInResponse(String accessToken, Instant expiresAt, UserResponse user) {

    public static SignInResponse of(SignIn signIn) {
        return new SignInResponse(signIn.accessToken(), signIn.expiresAt(), UserResponse.of(signIn.user()));
    }
}
