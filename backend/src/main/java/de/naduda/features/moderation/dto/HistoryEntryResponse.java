package de.naduda.features.moderation.dto;

import java.time.Instant;

import de.naduda.features.moderation.model.Actor;
import de.naduda.features.moderation.model.ReviewEvent;

public record HistoryEntryResponse(Instant at, Actor by, String action, String note) {

    public static HistoryEntryResponse of(ReviewEvent event) {
        return new HistoryEntryResponse(event.getAt(), event.getActor(), event.getAction(), event.getNote());
    }
}
