package de.naduda.infrastructure.web;

import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import de.naduda.shared.error.TooManyRequestsException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/** Applies {@link RateLimit} before a route runs. */
@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    private final RateLimiter rateLimiter;

    public RateLimitInterceptor(RateLimiter rateLimiter) {
        this.rateLimiter = rateLimiter;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod route)) {
            return true;
        }
        RateLimit limit = route.getMethodAnnotation(RateLimit.class);
        if (limit != null && !rateLimiter.allow(limit.action(), clientAddress(request), limit.perMinute())) {
            throw new TooManyRequestsException("Too many requests. Try again in a minute.");
        }
        return true;
    }

    /** The app listens behind a proxy on the same machine; the proxy appends the real address to this header. */
    static String clientAddress(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded == null || forwarded.isBlank()) {
            return request.getRemoteAddr();
        }
        String[] addresses = forwarded.split(",");
        return addresses[addresses.length - 1].strip();
    }
}
