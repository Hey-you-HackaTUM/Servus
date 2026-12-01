package de.naduda.features.challenge.types.checkin.model;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A challenge where one tap is counted: "I got a coffee", "I took the stairs". A tap counts 1
 * unless the challenge says otherwise: a staircase with 24 steps counts 24 steps per tap.
 */
@Entity
@DiscriminatorValue(CheckInChallenge.TYPE)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CheckInChallenge extends Challenge {

    public static final String TYPE = "check-in";
    public static final int MAX_AMOUNT = 1_000_000;
    public static final int MAX_UNIT = 30;

    /** How much one tap counts. */
    @Setter
    private Integer checkInAmount;

    /** What is counted, in the plural: "coffees", "steps". Empty if the challenge does not say. */
    @Setter
    private String checkInUnit;

    public CheckInChallenge(String slug, String title, String instruction, Instant createdAt) {
        super(slug, title, instruction, createdAt);
        this.checkInAmount = 1;
        this.checkInUnit = "";
    }
}
