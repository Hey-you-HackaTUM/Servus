package de.naduda.shared.error;

/** The uploaded file is not a picture this app accepts. */
public class InvalidPictureException extends DomainException {

    public InvalidPictureException(String message) {
        super(message);
    }
}
