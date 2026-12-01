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

    public ReviewEvent(String kind, Long subjectId, Instant at, Actor actor, String action, String note) {
        this.kind = kind;
        this.subjectId = subjectId;
        this.at = at;
        this.actor = actor;
        this.action = action;
        this.note = note;
    }
}
