package de.naduda.features.identity.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

import de.naduda.features.identity.model.Role;
import de.naduda.features.identity.service.AccessTokenService;

/**
 * Who may call what. Two rules cover the whole API:
 *
 * <ul>
 * <li>everything under /api/admin needs someone who signed in (the quest desk),</li>
 * <li>everything else is open to everyone (what phones and screens use).</li>
 * </ul>
 *
 * A controller does not have to say any of this: its address decides. Managing the users
 * themselves is for admins only.
 */
@Configuration
public class SecurityConfiguration {

    @Bean
    public SecurityFilterChain accessRules(HttpSecurity http) throws Exception {
        return http
                .authorizeHttpRequests(requests -> requests
                        .requestMatchers("/api/admin/users/**").hasRole(Role.ADMIN.name())
                        .requestMatchers("/api/admin/**").hasAnyRole(Role.ORGANIZER.name(), Role.ADMIN.name())
                        .requestMatchers("/api/identity/me", "/api/identity/me/**").authenticated()
                        .anyRequest().permitAll())
                .oauth2ResourceServer(tokens -> tokens.jwt(jwt -> jwt.jwtAuthenticationConverter(rolesFromToken()))
                        .authenticationEntryPoint(AccessRefusals.notSignedIn()).accessDeniedHandler(AccessRefusals.notAllowed()))
                .exceptionHandling(refusals -> refusals
                        .authenticationEntryPoint(AccessRefusals.notSignedIn()).accessDeniedHandler(AccessRefusals.notAllowed()))
                // Nothing is kept on the server between requests: every request shows its access token.
                .sessionManagement(sessions -> sessions.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // Forged requests from other websites rely on the browser adding a cookie by itself. The API
                // is not told who someone is by a cookie but by the token in a header, which only our own
                // pages can add. The refresh cookie is sent to /api/identity only and never from another site.
                .csrf(AbstractHttpConfigurer::disable)
                .build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    /** The token's claim "role" becomes the role the rules above ask for. */
    private static JwtAuthenticationConverter rolesFromToken() {
        JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
        roles.setAuthoritiesClaimName(AccessTokenService.ROLE);
        roles.setAuthorityPrefix("ROLE_");
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(roles);
        return converter;
    }
}
