package de.naduda.features.challenge.types.photoranking.service;

import java.util.List;
import java.util.Optional;

import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import de.naduda.features.challenge.model.Challenge;
import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.challenge.types.photoranking.model.PhotoRankingChallenge;
import de.naduda.features.challenge.types.photoranking.repository.PhotoRepository;
import de.naduda.features.moderation.model.Submission;
import de.naduda.features.moderation.model.Waiting;
import de.naduda.features.moderation.spi.Reviewable;
import de.naduda.shared.error.InvalidRequestException;
import de.naduda.shared.model.SubmissionStatus;
import lombok.RequiredArgsConstructor;

/** Photos, as the review sees them. */
@Component
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PhotoReview implements Reviewable {

    private final PhotoRepository photos;

    @Override
    public String kind() {
        return Photo.KIND;
    }

    @Override
    public Class<? extends Challenge> challengeClass() {
        return PhotoRankingChallenge.class;
    }

    @Override
    public Optional<Submission> findSubmission(Long id) {
        return photos.findById(id).map(PhotoReview::submission);
    }

    @Override
    public List<Submission> findSubmissions(Long challengeId) {
        return photos.findByChallengeId(challengeId).stream().map(PhotoReview::submission).toList();
    }

    @Override
    public List<Waiting> countWaiting() {
        return photos.countWaiting();
    }

    /** The corrected text of a photo is its title. */
    @Override
    @Transactional
    public void setStatus(Long id, SubmissionStatus status, String correctedText) {
        Optional<Photo> found = photos.findById(id);
        if (found.isEmpty()) {
            return;
        }
        if (correctedText != null) {
            String title = StringUtils.normalizeSpace(correctedText);
            if (title.length() > Photo.MAX_TITLE) {
                throw new InvalidRequestException("A title has at most %d characters".formatted(Photo.MAX_TITLE));
            }
            found.get().setTitle(title);
        }
        found.get().setStatus(status);
    }

    private static Submission submission(Photo photo) {
        return new Submission(photo.getId(), photo.getChallengeId(), photo.getTitle(), photo.getStatus(),
                photo.getCreatedAt(), photo.getFile());
    }
}
