package de.naduda.features.challenge.types.poll.model;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** The vote of one device in a poll. Votes are written by PollVoteRepository.put; this class only reads them. */
@Entity
@Table(name = "poll_vote")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PollVote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long challengeId;

    private Long optionId;

    /** Random id made by the browser, only used so a device has one vote per poll. */
    private String voterId;

    private Instant createdAt;
}
