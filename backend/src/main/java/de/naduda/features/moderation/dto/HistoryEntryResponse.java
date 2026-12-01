package de.naduda.features.moderation.dto;

import java.time.Instant;

import de.naduda.features.moderation.model.Actor;
import de.naduda.features.moderation.model.ReviewEvent;
import jakarta.annotation.Nullable;

/** @param name the person behind a step of the team, as far as it is known */
public record HistoryEntryResponse(Instant at, Actor by, @Nullable String name, String action, String note) {

    public static HistoryEntryResponse of(ReviewEvent event) {
        return new HistoryEntryResponse(event.getAt(), event.getActor(), event.getActorName(), event.getAction(), event.getNote());
    }
}
