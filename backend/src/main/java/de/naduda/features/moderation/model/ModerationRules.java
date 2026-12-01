package de.naduda.features.moderation.model;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * How the submissions of one challenge are reviewed. The organizer writes down what the challenge is
 * about and what must be filtered; the AI judges every submission of that challenge by this text.
 */
@Entity
@Table(name = "moderation_rules")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ModerationRules {

    public static final int MAX_GUIDANCE = 1000;

    @Id
    private Long challengeId;

    @Setter
    @Enumerated(EnumType.STRING)
    private ModerationMode mode;

    /** The organizer's own words: what the challenge is about, what is welcome, what must not appear. */
    @Setter
    private String guidance;

    /** The rules of a challenge whose organizer has not written any. */
    public ModerationRules(Long challengeId) {
        this.challengeId = challengeId;
        this.mode = ModerationMode.AUTO;
        this.guidance = "";
    }
}
