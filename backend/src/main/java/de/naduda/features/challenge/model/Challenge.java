package de.naduda.features.challenge.model;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One challenge people can take part in. Its slug is its address: /challenges/&lt;slug&gt;. */
@Entity
@Table(name = "challenge")
public class Challenge {

    public static final String DEFAULT_DESIGN = "default";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, updatable = false)
    private String slug;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private ChallengeType type;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String instruction;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ChallengeStatus status;

    /** Which look the pages and the display use: "default" for the type's standard look, or a named design. */
    @Column(nullable = false)
    private String design;

    /** Only used by photo rankings: may visitors add their own photos? */
    @Column(name = "visitor_uploads", nullable = false)
    private boolean visitorUploads;

    /** Optional: the period the challenge belongs to, e.g. an event. Displays chart activity over it. */
    @Column(name = "starts_at")
    private Instant startsAt;

    @Column(name = "ends_at")
    private Instant endsAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Challenge() {
        // for JPA
    }

    public Challenge(String slug, ChallengeType type, String title, String instruction, Instant createdAt) {
        this.slug = slug;
        this.type = type;
        this.title = title;
        this.instruction = instruction;
        this.status = ChallengeStatus.LIVE;
        this.design = DEFAULT_DESIGN;
        this.visitorUploads = true;
        this.createdAt = createdAt;
    }

    public boolean isPaused() {
        return status == ChallengeStatus.PAUSED;
    }

    public Long getId() {
        return id;
    }

    public String getSlug() {
        return slug;
    }

    public ChallengeType getType() {
        return type;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getInstruction() {
        return instruction;
    }

    public void setInstruction(String instruction) {
        this.instruction = instruction;
    }

    public ChallengeStatus getStatus() {
        return status;
    }

    public void setStatus(ChallengeStatus status) {
        this.status = status;
    }

    public String getDesign() {
        return design;
    }

    public void setDesign(String design) {
        this.design = design;
    }

    public boolean isVisitorUploads() {
        return visitorUploads;
    }

    public void setVisitorUploads(boolean visitorUploads) {
        this.visitorUploads = visitorUploads;
    }

    public Instant getStartsAt() {
        return startsAt;
    }

    public void setStartsAt(Instant startsAt) {
        this.startsAt = startsAt;
    }

    public Instant getEndsAt() {
        return endsAt;
    }

    public void setEndsAt(Instant endsAt) {
        this.endsAt = endsAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
