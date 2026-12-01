package de.naduda.features.sticker.model;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

/**
 * A point on the map: where a sticker hangs.
 *
 * @param latitude  degrees north of the equator, -90 to 90
 * @param longitude degrees east of Greenwich, -180 to 180
 */
@Embeddable
public record Place(
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude) {
}
