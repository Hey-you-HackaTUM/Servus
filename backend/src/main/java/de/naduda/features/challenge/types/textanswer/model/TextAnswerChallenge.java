package de.naduda.features.challenge.types.textanswer.model;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * A challenge that people answer with a short text: "Leave a compliment for a stranger". Answers
 * are public only after their review. It has no settings of its own.
 */
@Entity
@DiscriminatorValue(TextAnswerChallenge.TYPE)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TextAnswerChallenge extends Challenge {

    public static final String TYPE = "text-answer";

    public TextAnswerChallenge(String slug, String title, String instruction, Instant createdAt) {
        super(slug, title, instruction, createdAt);
    }

    @Override
    public String getType() {
        return TYPE;
    }
}
