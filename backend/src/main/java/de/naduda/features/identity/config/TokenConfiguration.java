package de.naduda.features.identity.config;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import de.naduda.infrastructure.config.NadudaProperties;
import lombok.extern.slf4j.Slf4j;

/**
 * Signing and checking access tokens, done by Spring Security with one secret key (HS256): this
 * app both gives the tokens out and checks them, so nobody else needs a key.
 */
@Slf4j
@Configuration
public class TokenConfiguration {

    private static final int KEY_BYTES = 32;

    /**
     * The key from the settings, or a random one for this run. With a random key every access token
     * stops being valid at a restart; people stay signed in all the same, because their refresh
     * token gets them a new one.
     */
    @Bean
    public SecretKey tokenKey(NadudaProperties properties) {
        byte[] key = properties.identity().tokenSecret().getBytes(StandardCharsets.UTF_8);
        if (key.length == 0) {
            key = new byte[KEY_BYTES];
            new SecureRandom().nextBytes(key);
            log.info("No naduda.identity.token-secret is set: access tokens are signed with a key made for this run");
        } else if (key.length < KEY_BYTES) {
            throw new IllegalStateException("naduda.identity.token-secret needs at least " + KEY_BYTES + " characters");
        }
        return new SecretKeySpec(key, "HmacSHA256");
    }

    @Bean
    public JwtEncoder jwtEncoder(SecretKey tokenKey) {
        return NimbusJwtEncoder.withSecretKey(tokenKey).algorithm(MacAlgorithm.HS256).build();
    }

    @Bean
    public JwtDecoder jwtDecoder(SecretKey tokenKey) {
        return NimbusJwtDecoder.withSecretKey(tokenKey).macAlgorithm(MacAlgorithm.HS256).build();
    }
}
