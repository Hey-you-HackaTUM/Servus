package de.naduda.features.challenge.types.photoranking.dto;

import java.time.Instant;

import de.naduda.features.challenge.types.photoranking.model.PhotoVote;

/** @param rose places the winner moved up */
public record DuelResponse(Long winnerId, Long loserId, Instant at, int rose) {

    public static DuelResponse of(PhotoVote vote) {
        return new DuelResponse(vote.getWinnerId(), vote.getLoserId(), vote.getCreatedAt(), vote.getRose());
    }
}
