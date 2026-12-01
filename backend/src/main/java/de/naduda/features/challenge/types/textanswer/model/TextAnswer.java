package de.naduda.features.challenge.types.textanswer.model;

import java.time.Instant;

import de.naduda.shared.model.SubmissionStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One answer to a text-answer challenge. Nothing about its author is stored. */
@Entity
@Table(name = "text_answer")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TextAnswer {

    /** How reviews name this kind of submission. */
    public static final String KIND = "text-answer";
    public static final int MIN_LENGTH = 3;
    public static final int MAX_LENGTH = 160;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(updatable = false)
    private Long challengeId;

    @Setter
    private String text;

    @Enumerated(EnumType.STRING)
    private SubmissionStatus status;

    @Column(updatable = false)
    private Instant createdAt;

    private Instant statusChangedAt;

    public TextAnswer(Long challengeId, String text, Instant createdAt) {
        this.challengeId = challengeId;
        this.text = text;
        this.status = SubmissionStatus.PENDING;
        this.createdAt = createdAt;
        this.statusChangedAt = createdAt;
    }

    /** A new status puts the answer on top of that status's list; without a change it keeps its place. */
    public void moveTo(SubmissionStatus status, Instant at) {
        if (this.status != status) {
            this.status = status;
            this.statusChangedAt = at;
        }
    }
}
