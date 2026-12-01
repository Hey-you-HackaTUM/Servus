package de.naduda.features.challenge.model;

import java.time.Instant;

import org.hibernate.Hibernate;

import de.naduda.shared.error.ChallengePausedException;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.DiscriminatorType;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * What every challenge has, whatever its type: an address, texts, a status, a design and a period.
 * Each challenge type is a subclass with its own settings; all of them live in one table and are
 * told apart by the column "type".
 */
@Entity
@Table(name = "challenge")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "type", discriminatorType = DiscriminatorType.STRING, length = 32)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public abstract class Challenge {

    public static final String DEFAULT_DESIGN = "default";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The address: /challenges/{slug}. Never changes, because it may be printed on stickers. */
    @Column(updatable = false)
    private String slug;

    @Setter
    private String title;

    @Setter
    private String instruction;

    @Setter
    @Enumerated(EnumType.STRING)
    private ChallengeStatus status;

    /** Which look the pages of this challenge use; "default" is the plain look of its type. */
    @Setter
    private String design;

    @Setter
    private Instant startsAt;

    @Setter
    private Instant endsAt;

    @Column(updatable = false)
    private Instant createdAt;

    protected Challenge(String slug, String title, String instruction, Instant createdAt) {
        this.slug = slug;
        this.title = title;
        this.instruction = instruction;
        this.status = ChallengeStatus.LIVE;
        this.design = DEFAULT_DESIGN;
        this.createdAt = createdAt;
    }

    /** The name of the challenge type, e.g. "check-in": the subclass's @DiscriminatorValue, as stored in the column "type". */
    public String getType() {
        return Hibernate.getClass(this).getAnnotation(DiscriminatorValue.class).value();
    }

    public void ensureLive() {
        if (status == ChallengeStatus.PAUSED) {
            throw new ChallengePausedException("This challenge is taking a break.");
        }
    }
}
