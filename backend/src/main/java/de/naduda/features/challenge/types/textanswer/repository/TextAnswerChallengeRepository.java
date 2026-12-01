package de.naduda.features.challenge.types.textanswer.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.challenge.types.textanswer.model.TextAnswerChallenge;

/** Finds text-answer challenges only: a slug that belongs to a poll is not found here. */
public interface TextAnswerChallengeRepository extends JpaRepository<TextAnswerChallenge, Long> {

    Optional<TextAnswerChallenge> findBySlug(String slug);
}
