package de.naduda.features.identity.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.identity.dto.ChangePasswordRequest;
import de.naduda.features.identity.dto.SignInRequest;
import de.naduda.features.identity.dto.SignInResponse;
import de.naduda.features.identity.dto.UpdateOwnAccountRequest;
import de.naduda.features.identity.dto.UserResponse;
import de.naduda.features.identity.model.SignIn;
import de.naduda.features.identity.service.SignInService;
import de.naduda.features.identity.service.UserService;
import de.naduda.infrastructure.web.RateLimit;
import de.naduda.shared.error.NotSignedInException;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/identity")
@Tag(name = "identity", description = "Signing in to the quest desk")
public class IdentityController {

    private final SignInService signInService;
    private final UserService userService;
    private final RefreshTokenCookie refreshTokenCookie;

    /**
     * Sign in with e-mail address and password.
     *
     * The answer holds an access token for the next minutes. What renews it comes as a cookie that
     * scripts cannot read.
     */
    @PostMapping("/sign-in")
    @RateLimit(action = "sign-in", perMinute = 10)
    public ResponseEntity<SignInResponse> signIn(@Valid @RequestBody SignInRequest request) {
        return answer(signInService.signIn(request.email(), request.password()));
    }

    /** Get a new access token; the cookie from signing in says who asks, and is replaced by a new one. */
    @PostMapping("/renewal")
    @RateLimit(action = "renewal", perMinute = 60)
    public ResponseEntity<SignInResponse> renewSignIn(@CookieValue(name = RefreshTokenCookie.NAME, required = false) String refreshToken) {
        if (refreshToken == null) {
            throw new NotSignedInException("Please sign in again");
        }
        return answer(signInService.renew(refreshToken));
    }

    /** Sign out on this device. */
    @PostMapping("/sign-out")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ResponseEntity<Void> signOut(@CookieValue(name = RefreshTokenCookie.NAME, required = false) String refreshToken) {
        if (refreshToken != null) {
            signInService.signOut(refreshToken);
        }
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, refreshTokenCookie.cleared().toString()).build();
    }

    /** Who is signed in. */
    @GetMapping("/me")
    @SecurityRequirement(name = "access-token")
    public UserResponse getSignedInUser(@AuthenticationPrincipal Jwt accessToken) {
        return userService.find(Long.valueOf(accessToken.getSubject()));
    }

    /** Change one's own name or e-mail address. The access token carries the new name from its next renewal on. */
    @PatchMapping("/me")
    @SecurityRequirement(name = "access-token")
    public UserResponse updateOwnAccount(@AuthenticationPrincipal Jwt accessToken, @Valid @RequestBody UpdateOwnAccountRequest changes) {
        return userService.updateOwnAccount(Long.valueOf(accessToken.getSubject()), changes);
    }

    /**
     * Change one's own password.
     *
     * Every other device of this person is signed out. This one gets a new access token and a new
     * cookie with the answer, so it stays signed in.
     */
    @PutMapping("/me/password")
    @SecurityRequirement(name = "access-token")
    public ResponseEntity<SignInResponse> changeOwnPassword(@AuthenticationPrincipal Jwt accessToken,
            @Valid @RequestBody ChangePasswordRequest request) {
        Long userId = Long.valueOf(accessToken.getSubject());
        userService.changeOwnPassword(userId, request.currentPassword(), request.newPassword());
        return answer(signInService.startAgain(userId));
    }

    private ResponseEntity<SignInResponse> answer(SignIn signIn) {
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, refreshTokenCookie.holding(signIn.refreshToken()).toString())
                .body(SignInResponse.of(signIn));
    }
}
