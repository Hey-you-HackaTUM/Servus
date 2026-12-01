package de.naduda.features.challenge.types.photoranking.model;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.shared.error.UploadsClosedException;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A challenge where people see two photos and tap the better one; all votes together rank the
 * photos. The team adds photos, and visitors may upload their own if the challenge allows it.
 */
@Entity
@DiscriminatorValue(PhotoRankingChallenge.TYPE)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PhotoRankingChallenge extends Challenge {

    public static final String TYPE = "photo-ranking";

    /** Visitors may upload photos; they take part once they were approved. */
    @Setter
    private Boolean uploadsOpen;

    public PhotoRankingChallenge(String slug, String title, String instruction, Instant createdAt) {
        super(slug, title, instruction, createdAt);
        this.uploadsOpen = true;
    }

    @Override
    public String getType() {
        return TYPE;
    }

    public void ensureUploadsOpen() {
        if (!uploadsOpen) {
            throw new UploadsClosedException("Uploads are closed for this challenge.");
        }
    }
}
