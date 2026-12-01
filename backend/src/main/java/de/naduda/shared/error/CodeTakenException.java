package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The address or sticker code is already in use. */
public class CodeTakenException extends DomainException {

    public CodeTakenException(String message) {
        super(HttpStatus.CONFLICT, message);
    }
}
