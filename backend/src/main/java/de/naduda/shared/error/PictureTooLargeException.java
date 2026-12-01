package de.naduda.shared.error;

/** The uploaded file is larger than the limit. */
public class PictureTooLargeException extends DomainException {

    public PictureTooLargeException(String message) {
        super(message);
    }
}
