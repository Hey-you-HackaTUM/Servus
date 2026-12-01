package de.naduda.features.challenge.types.photoranking.model;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * One vote: which of two photos won. Votes are written by PhotoVoteRepository.insertIfNew and
 * never changed; this class only reads them.
 */
@Entity
@Table(name = "photo_vote")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PhotoVote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long challengeId;

    private Long winnerId;

    private Long loserId;

    /** Random id made by the browser, only used to count each pair once per device. */
    private String voterId;

    /** How many places the winner moved up in the ranking. */
    private int rose;

    private Instant createdAt;
}
