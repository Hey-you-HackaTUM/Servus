package de.naduda.features.challenge.types.poll.model;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/** A challenge with a question and a few answers to choose from. Its settings are the answers (PollOption). */
@Entity
@DiscriminatorValue(PollChallenge.TYPE)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PollChallenge extends Challenge {

    public static final String TYPE = "poll";
    public static final int MIN_OPTIONS = 2;
    public static final int MAX_OPTIONS = 8;

    public PollChallenge(String slug, String title, String instruction, Instant createdAt) {
        super(slug, title, instruction, createdAt);
    }

    @Override
    public String getType() {
        return TYPE;
    }
}
