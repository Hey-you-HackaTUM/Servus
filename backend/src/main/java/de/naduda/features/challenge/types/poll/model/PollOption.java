package de.naduda.features.challenge.types.poll.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One answer people can choose in a poll. */
@Entity
@Table(name = "poll_option")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PollOption {

    public static final int MAX_LABEL = 60;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(updatable = false)
    private Long challengeId;

    @Setter
    private String label;

    /** The place of the option in the list, starting at 0. */
    @Setter
    private int position;

    public PollOption(Long challengeId, String label, int position) {
        this.challengeId = challengeId;
        this.label = label;
        this.position = position;
    }
}
