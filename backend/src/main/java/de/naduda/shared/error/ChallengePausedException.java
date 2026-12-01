package de.naduda.shared.error;

import org.springframework.http.HttpStatus;

/** The challenge is paused and takes nothing new. */
public class ChallengePausedException extends DomainException {

    public ChallengePausedException(String message) {
        super(HttpStatus.CONFLICT, message);
    }
}
