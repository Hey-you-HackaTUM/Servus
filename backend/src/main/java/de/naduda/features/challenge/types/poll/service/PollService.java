package de.naduda.features.challenge.types.poll.service;

import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.types.poll.dto.PollOptionResult;
import de.naduda.features.challenge.types.poll.dto.PollOptionSettings;
import de.naduda.features.challenge.types.poll.dto.PollResults;
import de.naduda.features.challenge.types.poll.dto.PollSettings;
import de.naduda.features.challenge.types.poll.model.OptionVotes;
import de.naduda.features.challenge.types.poll.model.PollChallenge;
import de.naduda.features.challenge.types.poll.model.PollOption;
import de.naduda.features.challenge.types.poll.repository.PollChallengeRepository;
import de.naduda.features.challenge.types.poll.repository.PollOptionRepository;
import de.naduda.features.challenge.types.poll.repository.PollVoteRepository;
import de.naduda.shared.error.InvalidRequestException;
import de.naduda.shared.error.NotFoundException;
import lombok.RequiredArgsConstructor;

/** Polls: a question, a few options, one vote per device. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PollService {

    public static final int MIN_OPTIONS = 2;
    public static final int MAX_OPTIONS = 8;

    private final PollChallengeRepository challenges;
    private final PollOptionRepository options;
    private final PollVoteRepository votes;
    private final Clock clock;

    /** Counts the vote of a device; a device that votes again changes its choice. */
    @Transactional
    public PollResults vote(String slug, Long optionId, String voterId) {
        PollChallenge challenge = challenges.findBySlug(slug)
                .orElseThrow(() -> new NotFoundException("Challenge not found"));
        challenge.ensureLive();
        if (!options.existsByIdAndChallengeId(optionId, challenge.getId())) {
            throw new NotFoundException("Option not found");
        }
        votes.put(challenge.getId(), optionId, voterId, clock.instant());
        return resultsOf(challenge);
    }

    public PollResults resultsOf(PollChallenge challenge) {
        Map<Long, Long> votesOf = votes.countPerOption(challenge.getId()).stream()
                .collect(Collectors.toMap(OptionVotes::optionId, OptionVotes::votes));
        List<PollOptionResult> results = optionsOf(challenge).stream()
                .map(option -> new PollOptionResult(option.getId(), option.getLabel(), votesOf.getOrDefault(option.getId(), 0L)))
                .toList();
        return new PollResults(results.stream().mapToLong(PollOptionResult::votes).sum(), results);
    }

    public PollSettings settingsOf(PollChallenge challenge) {
        return new PollSettings(optionsOf(challenge).stream().map(PollOptionSettings::of).toList());
    }

    /** Sets the options of a poll. Without a list the options stay as they are, but a poll cannot be without options. */
    @Transactional
    public void applySettings(PollChallenge challenge, PollSettings settings) {
        Map<Long, PollOption> existing = optionsOf(challenge).stream()
                .collect(Collectors.toMap(PollOption::getId, Function.identity()));
        if (settings.options() == null) {
            if (existing.isEmpty()) {
                throw new InvalidRequestException("A poll needs %d to %d options".formatted(MIN_OPTIONS, MAX_OPTIONS));
            }
            return;
        }
        for (int position = 0; position < settings.options().size(); position++) {
            PollOptionSettings wanted = settings.options().get(position);
            if (wanted.id() == null) {
                options.save(new PollOption(challenge.getId(), wanted.label(), position));
                continue;
            }
            PollOption kept = existing.remove(wanted.id());
            if (kept == null) {
                throw new InvalidRequestException("This poll has no option " + wanted.id());
            }
            kept.setLabel(wanted.label());
            kept.setPosition(position);
        }
        options.deleteAll(existing.values());  // no longer wanted; their votes go with them
    }

    private List<PollOption> optionsOf(PollChallenge challenge) {
        return options.findByChallengeIdOrderByPositionAscIdAsc(challenge.getId());
    }
}
