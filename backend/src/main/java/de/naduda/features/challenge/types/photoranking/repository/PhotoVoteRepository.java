package de.naduda.features.challenge.types.photoranking.repository;

import java.time.Instant;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.naduda.features.challenge.types.photoranking.model.PhotoVote;

public interface PhotoVoteRepository extends JpaRepository<PhotoVote, Long> {

    long countByChallengeId(Long challengeId);

    Optional<PhotoVote> findFirstByChallengeIdOrderByCreatedAtDescIdDesc(Long challengeId);

    /**
     * Stores a vote unless this browser already voted on this pair (the table's unique index decides,
     * whichever of the two photos it chose before). Returns 1 if the vote is new, 0 if it is a repeat.
     */
    @Modifying
    @Query(value = """
            insert into photo_vote (challenge_id, winner_id, loser_id, voter_id, rose, created_at)
            values (:challengeId, :winnerId, :loserId, :voterId, :rose, :createdAt)
            on conflict do nothing
            """, nativeQuery = true)
    int insertIfNew(@Param("challengeId") Long challengeId, @Param("winnerId") Long winnerId,
            @Param("loserId") Long loserId, @Param("voterId") String voterId, @Param("rose") int rose,
            @Param("createdAt") Instant createdAt);
}
