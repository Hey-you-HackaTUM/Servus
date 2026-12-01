package de.naduda.features.challenge.types.photoranking.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;

/** Finds photo-ranking challenges only: a slug that belongs to a poll is not found here. */
public interface PhotoRankingChallengeRepository extends JpaRepository<PhotoRankingChallenge, Long> {

    Optional<PhotoRankingChallenge> findBySlug(String slug);
}
