package de.naduda.features.challenge.types.checkin.service;

import java.time.Clock;
import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.types.checkin.dto.CheckInResults;
import de.naduda.features.challenge.types.checkin.model.CheckIn;
import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;
import de.naduda.features.challenge.types.checkin.repository.CheckInChallengeRepository;
import de.naduda.features.challenge.types.checkin.repository.CheckInRepository;
import de.naduda.shared.error.NotFoundException;

/** Check-in challenges: one tap is counted, the result is a total and a chart per hour. */
@Service
@Transactional(readOnly = true)
public class CheckInService {

    private final CheckInChallengeRepository challenges;
    private final CheckInRepository checkIns;
    private final Clock clock;

    public CheckInService(CheckInChallengeRepository challenges, CheckInRepository checkIns, Clock clock) {
        this.challenges = challenges;
        this.checkIns = checkIns;
        this.clock = clock;
    }

    @Transactional
    public CheckInResults checkIn(String slug) {
        CheckInChallenge challenge = require(slug);
        challenge.ensureLive();
        checkIns.save(new CheckIn(challenge.getId(), clock.instant()));
        return resultsOf(challenge);
    }

    /** For the quest desk: takes back a mistaken or test tap. */
    @Transactional
    public CheckInResults undoLatest(String slug) {
        CheckInChallenge challenge = require(slug);
        checkIns.findFirstByChallengeIdOrderByCreatedAtDescIdDesc(challenge.getId()).ifPresent(checkIns::delete);
        return resultsOf(challenge);
    }

    public CheckInResults resultsOf(CheckInChallenge challenge) {
        List<Instant> times = checkIns.findTimes(challenge.getId());
        Instant since = challenge.getStartsAt() != null ? challenge.getStartsAt() : challenge.getCreatedAt();
        List<Integer> hours = HourlyChart.perHour(times, since, challenge.getEndsAt(), clock.instant());
        return new CheckInResults(times.size(), since, hours);
    }

    private CheckInChallenge require(String slug) {
        return challenges.findBySlug(slug).orElseThrow(() -> new NotFoundException("Challenge not found"));
    }
}
