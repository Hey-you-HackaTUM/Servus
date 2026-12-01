package de.naduda.features.challenge.types.checkin.model;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/** A challenge where one tap is counted: "I got a coffee", "I took the stairs". It has no settings of its own. */
@Entity
@DiscriminatorValue(CheckInChallenge.TYPE)
public class CheckInChallenge extends Challenge {

    public static final String TYPE = "check-in";

    protected CheckInChallenge() {
        // for JPA
    }

    public CheckInChallenge(String slug, String title, String instruction, Instant createdAt) {
        super(slug, title, instruction, createdAt);
    }

    @Override
    public String getType() {
        return TYPE;
    }
}
