package de.naduda.features.challenge.types.photoranking.dto;

import de.naduda.features.challenge.spi.ChallengeSettings;

/** @param uploadsOpen visitors may upload their own photos; left out when creating, uploads are open */
public record PhotoRankingSettings(Boolean uploadsOpen) implements ChallengeSettings {
}
