package de.naduda.features.challenge.types.checkin.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.challenge.types.checkin.model.CheckIn;

public interface CheckInRepository extends JpaRepository<CheckIn, Long> {

    List<CheckIn> findByChallengeIdOrderByCreatedAtAscIdAsc(Long challengeId);

    Optional<CheckIn> findFirstByChallengeIdOrderByCreatedAtDescIdDesc(Long challengeId);
}
