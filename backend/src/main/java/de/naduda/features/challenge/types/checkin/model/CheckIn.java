package de.naduda.features.challenge.types.checkin.model;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** One tap in a check-in challenge. Nothing about the person is stored, only when it happened and how much it counted. */
@Entity
@Table(name = "check_in")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CheckIn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(updatable = false)
    private Long challengeId;

    /** What this tap counted: the challenge's amount per tap at that moment. */
    @Column(updatable = false)
    private int amount;

    @Column(updatable = false)
    private Instant createdAt;

    public CheckIn(Long challengeId, int amount, Instant createdAt) {
        this.challengeId = challengeId;
        this.amount = amount;
        this.createdAt = createdAt;
    }
}
