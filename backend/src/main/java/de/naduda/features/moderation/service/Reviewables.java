package de.naduda.features.moderation.service;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.moderation.spi.Reviewable;
import de.naduda.shared.error.NotFoundException;

/** All kinds of submissions that are reviewed, found through Spring. */
@Component
public class Reviewables {

    private final Map<String, Reviewable> byKind;

    public Reviewables(List<Reviewable> found) {
        this.byKind = found.stream().collect(Collectors.toMap(Reviewable::kind, Function.identity()));
    }

    public Reviewable of(String kind) {
        Reviewable reviewable = byKind.get(kind);
        if (reviewable == null) {
            throw new NotFoundException("Not found");
        }
        return reviewable;
    }

    public Collection<Reviewable> all() {
        return byKind.values();
    }

    /** The kind of submission a challenge takes. Not found for a challenge that takes none, such as a check-in. */
    public Reviewable forChallenge(Challenge challenge) {
        return byKind.values().stream().filter(reviewable -> reviewable.challengeClass().isInstance(challenge))
                .findFirst().orElseThrow(() -> new NotFoundException("This challenge takes no submissions"));
    }
}
