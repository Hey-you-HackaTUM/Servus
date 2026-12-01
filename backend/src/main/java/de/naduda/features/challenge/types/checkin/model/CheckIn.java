package de.naduda.features.challenge.types.checkin.model;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One tap in a check-in challenge. Nothing about the person is stored, only when it happened. */
@Entity
@Table(name = "check_in")
public class CheckIn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "challenge_id", nullable = false, updatable = false)
    private Long challengeId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected CheckIn() {
        // for JPA
    }

    public CheckIn(Long challengeId, Instant createdAt) {
        this.challengeId = challengeId;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getChallengeId() {
        return challengeId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
