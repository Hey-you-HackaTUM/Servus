package de.naduda.features.challenge.types.photoranking.dto;

import com.fasterxml.jackson.annotation.JsonTypeName;

import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;
import de.naduda.features.challenge.spi.ChallengeSettings;

/** @param uploadsOpen visitors may upload their own photos; left out when creating, uploads are open */
@JsonTypeName(PhotoRankingChallenge.TYPE)
public record PhotoRankingSettings(Boolean uploadsOpen) implements ChallengeSettings {
}
