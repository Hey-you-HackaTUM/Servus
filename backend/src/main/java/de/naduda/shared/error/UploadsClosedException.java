package de.naduda.shared.error;

/** Visitors may not upload to this challenge. */
public class UploadsClosedException extends DomainException {

    public UploadsClosedException(String message) {
        super(message);
    }
}
