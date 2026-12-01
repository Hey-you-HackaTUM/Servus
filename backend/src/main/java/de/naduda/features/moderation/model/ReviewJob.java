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
import lombok.Setter;

/** A submission that waits for the AI check. */
@Entity
@Table(name = "review_job")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ReviewJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(updatable = false)
    private String kind;

    @Column(updatable = false)
    private Long subjectId;

    @Setter
    @Enumerated(EnumType.STRING)
    private ReviewJobState state;

    @Column(updatable = false)
    private Instant createdAt;

    public ReviewJob(String kind, Long subjectId, Instant createdAt) {
        this.kind = kind;
        this.subjectId = subjectId;
        this.state = ReviewJobState.WAITING;
        this.createdAt = createdAt;
    }
}
