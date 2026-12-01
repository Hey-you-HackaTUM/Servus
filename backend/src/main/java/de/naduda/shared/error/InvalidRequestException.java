package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The request is understood but asks for something that is not possible, e.g. settings of another challenge type. */
public class InvalidRequestException extends DomainException {

    public InvalidRequestException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}
