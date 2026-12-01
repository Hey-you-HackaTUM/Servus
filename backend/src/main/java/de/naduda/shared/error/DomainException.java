package de.naduda.shared.error;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/**
 * Base class of everything a service refuses on purpose. Each kind of refusal says itself which
 * HTTP status answers it, and Spring turns it into a problem detail (RFC 9457):
 * {"status": 404, "detail": "Challenge not found"}. The message is shown to the person using the page.
 * A new kind of refusal is a new subclass; nothing else has to be told about it.
 */
public abstract class DomainException extends ErrorResponseException {

    protected DomainException(HttpStatus status, String message) {
        super(status, ProblemDetail.forStatusAndDetail(status, message), null);
    }
}
