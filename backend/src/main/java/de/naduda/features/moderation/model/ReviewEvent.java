package de.naduda.features.moderation.model;

import java.time.Instant;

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

/** One line in a submission's history: who did what, and when. Never changed after it was written. */
@Entity
@Table(name = "review_event")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ReviewEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String kind;

    private Long subjectId;

    private Instant at;

    @Enumerated(EnumType.STRING)
    private Actor actor;

    private String action;

    private String note;

    /** The person behind a step of the team, as far as it is known. */
    private String actorName;

    /** A step of the AI or a visitor. */
    public ReviewEvent(String kind, Long subjectId, Instant at, Actor actor, String action, String note) {
        this(kind, subjectId, at, actor, action, note, null);
    }

    public ReviewEvent(String kind, Long subjectId, Instant at, Actor actor, String action, String note, String actorName) {
        this.kind = kind;
        this.subjectId = subjectId;
        this.at = at;
        this.actor = actor;
        this.action = action;
        this.note = note;
        this.actorName = actorName;
    }
}
