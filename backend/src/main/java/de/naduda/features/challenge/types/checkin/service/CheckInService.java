package de.naduda.features.challenge.types.checkin.service;

import java.time.Clock;
import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.types.checkin.model.HourlyChart;
import de.naduda.features.challenge.types.checkin.dto.CheckInResults;
import de.naduda.features.challenge.types.checkin.model.CheckIn;
import de.naduda.features.challenge.types.checkin.model.CheckInChallenge;
import de.naduda.features.challenge.service.ChallengeLookup;
import de.naduda.features.challenge.types.checkin.repository.CheckInRepository;
import lombok.RequiredArgsConstructor;

/** Check-in challenges: a tap counts the challenge's amount, the result is a total and a chart per hour. */
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class CheckInService {

    private final ChallengeLookup challenges;
    private final CheckInRepository checkIns;
    private final Clock clock;

    @Transactional
    public CheckInResults checkIn(String slug) {
        CheckInChallenge challenge = require(slug);
        challenge.ensureLive();
        checkIns.save(new CheckIn(challenge.getId(), challenge.getCheckInAmount(), clock.instant()));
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
        List<CheckIn> all = checkIns.findByChallengeIdOrderByCreatedAtAscIdAsc(challenge.getId());
        Instant since = challenge.getStartsAt() != null ? challenge.getStartsAt() : challenge.getCreatedAt();
        List<Long> hours = HourlyChart.perHour(all, since, challenge.getEndsAt(), clock.instant());
        return new CheckInResults(all.stream().mapToLong(CheckIn::getAmount).sum(), all.size(), since, hours);
    }

    private CheckInChallenge require(String slug) {
        return challenges.require(slug, CheckInChallenge.class);
    }
}
