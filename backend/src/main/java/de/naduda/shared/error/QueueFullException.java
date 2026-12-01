package de.naduda.shared.error;

/** Too many submissions are waiting for review. */
public class QueueFullException extends DomainException {

    public QueueFullException(String message) {
        super(message);
    }
}
