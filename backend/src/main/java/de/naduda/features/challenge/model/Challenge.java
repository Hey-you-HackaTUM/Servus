package de.naduda.features.challenge.model;

import java.time.Instant;

import de.naduda.shared.error.ChallengePausedException;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.DiscriminatorType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;

/**
 * What every challenge has in common: an address, texts, a status and a design. Each challenge type
 * extends this class and adds its own settings; the "type" column says which subclass a row is.
 */
@Entity
@Table(name = "challenge")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "type", discriminatorType = DiscriminatorType.STRING, length = 32)
public abstract class Challenge {

    public static final String DEFAULT_DESIGN = "default";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The address: /challenges/&lt;slug&gt;. Never changes, because it may be printed as a QR code. */
    @Column(nullable = false, unique = true, updatable = false)
    private String slug;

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

    protected Challenge(String slug, String title, String instruction, Instant createdAt) {
        this.slug = slug;
        this.title = title;
        this.instruction = instruction;
        this.status = ChallengeStatus.LIVE;
        this.design = DEFAULT_DESIGN;
        this.createdAt = createdAt;
    }

    /** The type's name, as it appears in the API and in the "type" column, e.g. "check-in". */
    public abstract String getType();

    /** Taking part needs a live challenge: a paused one only shows its results. */
    public void ensureLive() {
        if (status == ChallengeStatus.PAUSED) {
            throw new ChallengePausedException("This challenge is taking a break.");
        }
    }

    public Long getId() {
        return id;
    }

    public String getSlug() {
        return slug;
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
