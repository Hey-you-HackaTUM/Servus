package de.naduda.shared.error;

/** Base class of everything a service refuses on purpose. The message is shown to the person using the page. */
public abstract class DomainException extends RuntimeException {

    public DomainException(String message) {
        super(message);
    }
}
