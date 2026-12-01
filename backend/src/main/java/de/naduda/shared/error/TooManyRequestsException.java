package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** One address sent more requests than the limit allows. */
public class TooManyRequestsException extends DomainException {

    public TooManyRequestsException(String message) {
        super(HttpStatus.TOO_MANY_REQUESTS, message);
    }
}
