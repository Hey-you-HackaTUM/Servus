package de.naduda.features.challenge.types.photoranking.model;

import java.time.Instant;

import de.naduda.shared.model.SubmissionStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One photo in a photo-ranking challenge, with its record of duels. Nothing about who uploaded it is stored. */
@Entity
@Table(name = "photo")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Photo {

    /** How reviews name this kind of submission. */
    public static final String KIND = "photo";
    /** Where everyone gets the picture of an approved photo: this address followed by the file name. */
    public static final String PICTURE_ADDRESS = "/api/media/";
    public static final int MAX_TITLE = 60;
    public static final double START_RATING = 1000.0;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(updatable = false)
    private Long challengeId;

    /** A label for the team. It is never shown in public, because a caption can carry a name. */
    @Setter
    private String title;

    /** The stored picture: a file name the picture storage gave out. */
    @Column(updatable = false)
    private String file;

    @Setter
    @Enumerated(EnumType.STRING)
    private SubmissionStatus status;

    /** Elo rating. */
    private double rating;

    private int wins;

    private int duels;

    @Column(updatable = false)
    private Instant createdAt;

    public Photo(Long challengeId, String title, String file, SubmissionStatus status, Instant createdAt) {
        this.challengeId = challengeId;
        this.title = title;
        this.file = file;
        this.status = status;
        this.rating = START_RATING;
        this.createdAt = createdAt;
    }

    public void won(double newRating) {
        this.rating = newRating;
        this.wins++;
        this.duels++;
    }

    public void lost(double newRating) {
        this.rating = newRating;
        this.duels++;
    }
}
