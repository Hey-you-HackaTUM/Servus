package de.naduda.features.sticker.model;

import java.time.Instant;

import de.naduda.features.challenge.model.Challenge;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A QR sticker. Its code never changes once it is printed; the challenge it opens and the note
 * where it hangs can change at any time, so a sticker never has to be reprinted.
 */
@Entity
@Table(name = "sticker")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Sticker {

    public static final int MAX_LABEL = 80;

    /** The printed code, upper case. */
    @Id
    private String code;

    @Setter
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "challenge_id")
    private Challenge challenge;

    /** Where the sticker hangs, for the team. */
    @Setter
    private String label;

    /** Where the sticker hangs, for the desk's map; null for a sticker without a place. */
    @Setter
    @Embedded
    private Place place;

    /** A paused sticker looks like an unknown one to whoever scans it. */
    @Setter
    private boolean active;

    /** Counted by StickerRepository.countScan, so two scans at the same moment both count. */
    @Column(updatable = false)
    private int scans;

    @Column(updatable = false)
    private Instant lastScanAt;

    @Column(updatable = false)
    private Instant createdAt;
}
