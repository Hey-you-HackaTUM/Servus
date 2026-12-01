package de.naduda.shared.error;

/** The challenge takes no input at the moment. */
public class ChallengePausedException extends DomainException {

    public ChallengePausedException(String message) {
        super(message);
    }
}
