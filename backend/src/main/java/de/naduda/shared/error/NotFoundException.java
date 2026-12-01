package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The challenge, answer, photo, picture or sticker does not exist (or is not public). */
public class NotFoundException extends DomainException {

    public NotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }
}
