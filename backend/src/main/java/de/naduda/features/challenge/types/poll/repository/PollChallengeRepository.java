package de.naduda.features.challenge.types.poll.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.challenge.types.poll.model.PollChallenge;

/** Finds polls only: a slug that belongs to a check-in challenge is not found here. */
public interface PollChallengeRepository extends JpaRepository<PollChallenge, Long> {

    Optional<PollChallenge> findBySlug(String slug);
}
