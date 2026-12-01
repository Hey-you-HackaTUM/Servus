package de.naduda.shared.error;

/** The challenge, answer, photo, picture or sticker does not exist (or is not public). */
public class NotFoundException extends DomainException {

    public NotFoundException(String message) {
        super(message);
    }
}
