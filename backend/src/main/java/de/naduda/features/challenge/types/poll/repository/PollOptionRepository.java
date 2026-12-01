package de.naduda.features.challenge.types.poll.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.challenge.types.poll.model.PollOption;

public interface PollOptionRepository extends JpaRepository<PollOption, Long> {

    List<PollOption> findByChallengeIdOrderByPositionAscIdAsc(Long challengeId);

    boolean existsByIdAndChallengeId(Long id, Long challengeId);
}
