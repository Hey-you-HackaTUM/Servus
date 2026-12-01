package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** Too many submissions wait for their review. */
public class QueueFullException extends DomainException {

    public QueueFullException(String message) {
        super(HttpStatus.SERVICE_UNAVAILABLE, message);
    }
}
