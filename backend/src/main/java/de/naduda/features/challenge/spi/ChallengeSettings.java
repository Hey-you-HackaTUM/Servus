package de.naduda.features.challenge.spi;

import com.fasterxml.jackson.annotation.JsonTypeInfo;

/**
 * The settings only one challenge type has, e.g. the options of a poll. In JSON the object carries
 * the type's name: {"type": "poll", "options": [...]}. Each type provides its own implementation.
 */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
public interface ChallengeSettings {
}
