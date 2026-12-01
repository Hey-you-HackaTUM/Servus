package de.naduda.shared.error;

/** The request is well-formed but asks for something that does not fit, e.g. poll settings for a check-in. */
public class InvalidRequestException extends DomainException {

    public InvalidRequestException(String message) {
        super(message);
    }
}
