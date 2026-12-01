package de.naduda.features.challenge.spi;

import com.fasterxml.jackson.annotation.JsonTypeInfo;

/**
 * What a challenge has to show: a total, a ranking, a wall of answers. In JSON the object carries
 * the type's name: {"type": "check-in", "total": 42, ...}. Each type provides its own implementation.
 */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
public interface ChallengeResults {
}
