package de.naduda.features.identity.service;

import java.time.Duration;
import java.util.Locale;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.identity.model.SignIn;
import de.naduda.features.identity.model.User;
import de.naduda.features.identity.repository.UserRepository;
import de.naduda.shared.error.NotSignedInException;
import lombok.RequiredArgsConstructor;

/** Signing in, staying signed in, signing out. */
@Service
@RequiredArgsConstructor
public class SignInService {

    /** One message for an unknown e-mail, a wrong password and someone who is not active: nobody learns which it was. */
    private static final String REFUSED = "The e-mail address or the password is wrong";

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AccessTokenService accessTokens;
    private final RefreshTokenService refreshTokens;

    @Transactional
    public SignIn signIn(String email, String password) {
        Optional<User> user = users.findByEmail(email.toLowerCase(Locale.ROOT));
        // checked also when there is no such user, so the answer takes the same time either way
        boolean rightPassword = passwordEncoder.matches(password, user.map(User::getPasswordHash).orElse(passwordEncoder.encode("")));
        if (user.isEmpty() || !rightPassword || !user.get().isActive()) {
            throw new NotSignedInException(REFUSED);
        }
        return newSignIn(user.get());
    }

    /** Exchanges a refresh token for a new access token and a new refresh token. */
    @Transactional
    public SignIn renew(String refreshToken) {
        User user = refreshTokens.redeem(refreshToken).flatMap(users::findById).filter(User::isActive)
                .orElseThrow(() -> new NotSignedInException("Please sign in again"));
        return newSignIn(user);
    }

    /** Ends the sign-in this token belongs to. An unknown token is no error: signed out is signed out. */
    @Transactional
    public void signOut(String refreshToken) {
        refreshTokens.redeem(refreshToken);
    }

    /**
     * A fresh sign-in for someone whose other sign-ins were just ended, so the device they are
     * using stays signed in: after they changed their own password.
     */
    @Transactional
    public SignIn startAgain(Long userId) {
        return newSignIn(users.findById(userId).orElseThrow(() -> new NotSignedInException("Please sign in again")));
    }

    private SignIn newSignIn(User user) {
        Jwt accessToken = accessTokens.issueFor(user);
        Duration lifetime = Duration.between(accessToken.getIssuedAt(), accessToken.getExpiresAt());
        return new SignIn(user, accessToken.getTokenValue(), accessToken.getExpiresAt(), lifetime, refreshTokens.issueFor(user.getId()));
    }
}
