package de.naduda.features.moderation.model;

import java.time.Instant;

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

/** The AI's advice for one submission and who decided about it. */
@Entity
@Table(name = "review")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The kind of submission, for example "text-answer". Together with subjectId it names the submission. */
    @Column(updatable = false)
    private String kind;

    @Column(updatable = false)
    private Long subjectId;

    /** The AI check is queued or running. */
    private boolean checking;

    @Enumerated(EnumType.STRING)
    private AiDecision aiDecision;

    @Enumerated(EnumType.STRING)
    private AiCategory aiCategory;

    private String aiReason;

    private String aiModel;

    private Instant aiCheckedAt;

    @Enumerated(EnumType.STRING)
    private Actor decidedBy;

    private Instant decidedAt;

    /** The person of the team who decided, as far as it is known. */
    private String decidedByName;

    public Review(String kind, Long subjectId) {
        this.kind = kind;
        this.subjectId = subjectId;
    }

    public void startChecking() {
        this.checking = true;
    }

    public void advisedByAi(Verdict verdict, String model, Instant at) {
        this.aiDecision = verdict.decision();
        this.aiCategory = verdict.category();
        this.aiReason = verdict.reason();
        this.aiModel = model;
        this.aiCheckedAt = at;
        this.checking = false;
    }

    /** A decision by a person also ends a running AI check, so it cannot override the decision. */
    public void decidedByTeam(Instant at, String name) {
        this.decidedBy = Actor.TEAM;
        this.decidedByName = name;
        this.decidedAt = at;
        this.checking = false;
    }

    public void decidedByAi(Instant at) {
        this.decidedBy = Actor.AI;
        this.decidedByName = null;
        this.decidedAt = at;
    }

    public boolean isDecided() {
        return decidedBy != null;
    }
}
