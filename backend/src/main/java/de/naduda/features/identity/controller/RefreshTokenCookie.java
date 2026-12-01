package de.naduda.features.identity.controller;

import java.time.Duration;

import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import de.naduda.infrastructure.config.NadudaProperties;
import lombok.RequiredArgsConstructor;

/**
 * The cookie that carries the refresh token. Scripts cannot read it (HttpOnly), the browser sends
 * it to the sign-in endpoints only (Path) and never along with a request that another website
 * started (SameSite), and where the site runs on HTTPS only over HTTPS (Secure).
 */
@Component
@RequiredArgsConstructor
public class RefreshTokenCookie {

    public static final String NAME = "naduda_refresh";
    private static final String PATH = "/api/identity";

    private final NadudaProperties properties;

    public ResponseCookie holding(String refreshToken) {
        return cookie(refreshToken, properties.identity().refreshTokenLifetime());
    }

    /** Tells the browser to forget the cookie. */
    public ResponseCookie cleared() {
        return cookie("", Duration.ZERO);
    }

    private ResponseCookie cookie(String value, Duration lifetime) {
        return ResponseCookie.from(NAME, value).httpOnly(true).secure(properties.publicUrl().startsWith("https"))
                .sameSite("Strict").path(PATH).maxAge(lifetime).build();
    }
}
