package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The challenge does not take uploads from visitors. */
public class UploadsClosedException extends DomainException {

    public UploadsClosedException(String message) {
        super(HttpStatus.FORBIDDEN, message);
    }
}
