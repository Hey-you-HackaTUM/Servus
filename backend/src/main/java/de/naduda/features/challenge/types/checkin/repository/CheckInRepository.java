package de.naduda.features.challenge.types.checkin.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.naduda.features.challenge.types.checkin.model.CheckIn;

public interface CheckInRepository extends JpaRepository<CheckIn, Long> {

    @Query("select c.createdAt from CheckIn c where c.challengeId = :challengeId order by c.createdAt")
    List<Instant> findTimes(@Param("challengeId") Long challengeId);

    Optional<CheckIn> findFirstByChallengeIdOrderByCreatedAtDescIdDesc(Long challengeId);
}
