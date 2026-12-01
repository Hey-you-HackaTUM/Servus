package de.naduda.shared.error;

/** The wished-for slug or sticker code exists already or is reserved. */
public class CodeTakenException extends DomainException {

    public CodeTakenException(String message) {
        super(message);
    }
}
