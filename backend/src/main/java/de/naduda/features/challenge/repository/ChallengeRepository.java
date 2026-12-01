package de.naduda.features.challenge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.challenge.model.Challenge;

public interface ChallengeRepository extends JpaRepository<Challenge, Long> {

    Optional<Challenge> findBySlug(String slug);

    boolean existsBySlug(String slug);

    List<Challenge> findAllByOrderByCreatedAtAscIdAsc();
}
