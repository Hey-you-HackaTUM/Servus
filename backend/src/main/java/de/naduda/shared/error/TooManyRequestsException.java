package de.naduda.shared.error;

/** One address sent more requests than the limit allows. */
public class TooManyRequestsException extends DomainException {

    public TooManyRequestsException(String message) {
        super(message);
    }
}
