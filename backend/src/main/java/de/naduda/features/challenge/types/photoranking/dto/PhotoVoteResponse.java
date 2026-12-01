package de.naduda.features.challenge.types.photoranking.dto;

/** @param counted false: this device already voted on this pair */
public record PhotoVoteResponse(boolean counted) {
}
