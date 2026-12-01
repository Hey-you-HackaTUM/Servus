package de.naduda.features.challenge.types.photoranking.dto;

import java.util.List;

import de.naduda.features.challenge.spi.ChallengeResults;

/**
 * @param votes    all votes of the challenge
 * @param photos   the approved photos, best first
 * @param lastDuel the latest vote, null before the first one
 */
public record PhotoRankingResults(long votes, List<PhotoResponse> photos, DuelResponse lastDuel) implements ChallengeResults {
}
