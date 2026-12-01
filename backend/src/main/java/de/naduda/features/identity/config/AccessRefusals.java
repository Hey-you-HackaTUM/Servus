package de.naduda.features.identity.config;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;
import org.springframework.security.oauth2.server.resource.web.access.BearerTokenAccessDeniedHandler;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import jakarta.servlet.http.HttpServletResponse;

/**
 * What someone is told who may not call something. Spring Security answers such requests before
 * they reach a controller, with the right status and header but without a text. These two add the
 * same kind of body every other refusal of the API has: {"status": 401, "detail": "..."}.
 */
public final class AccessRefusals {

    private AccessRefusals() {
    }

    /** No access token, or one that is not valid (any more). */
    public static AuthenticationEntryPoint notSignedIn() {
        BearerTokenAuthenticationEntryPoint standard = new BearerTokenAuthenticationEntryPoint();
        return (request, response, failure) -> {
            standard.commence(request, response, failure);
            write(response, HttpStatus.UNAUTHORIZED, "Sign in to use the quest desk");
        };
    }

    /** Signed in, but the role does not allow it. */
    public static AccessDeniedHandler notAllowed() {
        BearerTokenAccessDeniedHandler standard = new BearerTokenAccessDeniedHandler();
        return (request, response, refusal) -> {
            standard.handle(request, response, refusal);
            write(response, HttpStatus.FORBIDDEN, "Your role does not allow this");
        };
    }

    private static void write(HttpServletResponse response, HttpStatus status, String detail) throws IOException {
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.getWriter().write("{\"status\":%d,\"title\":\"%s\",\"detail\":\"%s\"}".formatted(status.value(), status.getReasonPhrase(), detail));
    }
}
