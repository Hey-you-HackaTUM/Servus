package de.naduda.features.identity.service;

import java.time.Clock;
import java.time.Instant;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import de.naduda.features.identity.model.User;
import de.naduda.infrastructure.config.NadudaProperties;
import de.naduda.infrastructure.web.SignedInName;
import lombok.RequiredArgsConstructor;

/**
 * Makes access tokens: signed notes (JWT) that say who someone is and what they may do. The API
 * believes a token without asking the database, which is why a token is valid only for minutes.
 */
@Service
@RequiredArgsConstructor
public class AccessTokenService {

    /** The claim that carries the role; the API's access rules read it. */
    public static final String ROLE = "role";
    private static final String ISSUER = "naduda";

    private final JwtEncoder encoder;
    private final NadudaProperties properties;
    private final Clock clock;

    public Jwt issueFor(User user) {
        Instant now = clock.instant();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(ISSUER)
                .subject(String.valueOf(user.getId()))
                .issuedAt(now)
                .expiresAt(now.plus(properties.identity().accessTokenLifetime()))
                .claim(ROLE, user.getRole().name())
                .claim(SignedInName.CLAIM, user.getName())
                .build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims));
    }
}
