package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The uploaded file is not a picture this app accepts. */
public class InvalidPictureException extends DomainException {

    public InvalidPictureException(String message) {
        super(HttpStatus.UNPROCESSABLE_CONTENT, message);
    }
}
