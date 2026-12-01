package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The uploaded file is larger than the limit. */
public class PictureTooLargeException extends DomainException {

    public PictureTooLargeException(String message) {
        super(HttpStatus.CONTENT_TOO_LARGE, message);
    }
}
