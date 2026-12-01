package de.naduda.features.challenge.types.photoranking.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import java.util.List;

import jakarta.annotation.Nullable;

import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;
import de.naduda.features.challenge.spi.ChallengeResults;

/**
 * @param votes    all votes of the challenge
 * @param photos   the approved photos, best first
 * @param lastDuel the latest vote, null before the first one
 */
@JsonTypeName(PhotoRankingChallenge.TYPE)
public record PhotoRankingResults(long votes, List<PhotoResponse> photos, @Nullable DuelResponse lastDuel) implements ChallengeResults {
}
