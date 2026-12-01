package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The sign-in failed, or what kept someone signed in is no longer valid. */
public class NotSignedInException extends DomainException {

    public NotSignedInException(String message) {
        super(HttpStatus.UNAUTHORIZED, message);
    }
}
