package de.naduda.features.challenge.types.poll.repository;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.naduda.features.challenge.types.poll.model.OptionVotes;
import de.naduda.features.challenge.types.poll.model.PollVote;

public interface PollVoteRepository extends JpaRepository<PollVote, Long> {

    @Query("""
            select new de.naduda.features.challenge.types.poll.model.OptionVotes(vote.optionId, count(vote))
            from PollVote vote where vote.challengeId = :challengeId group by vote.optionId
            """)
    List<OptionVotes> countPerOption(@Param("challengeId") Long challengeId);

    /** Stores the vote of a device. A device has one vote per poll: voting again changes its choice. */
    @Modifying
    @Query(value = """
            insert into poll_vote (challenge_id, option_id, voter_id, created_at)
            values (:challengeId, :optionId, :voterId, :createdAt)
            on conflict (challenge_id, voter_id) do update set option_id = excluded.option_id
            """, nativeQuery = true)
    void put(@Param("challengeId") Long challengeId, @Param("optionId") Long optionId,
            @Param("voterId") String voterId, @Param("createdAt") Instant createdAt);
}
