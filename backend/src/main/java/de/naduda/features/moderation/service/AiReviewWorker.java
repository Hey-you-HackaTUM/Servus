package de.naduda.features.moderation.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/** Works through the queue of AI checks while the app runs. Off in tests and in test runs of a release. */
@Slf4j
@Component
@EnableScheduling
@RequiredArgsConstructor
@ConditionalOnProperty(name = "naduda.moderation.worker-enabled", havingValue = "true")
public class AiReviewWorker {

    private final AiReviewService aiReviewService;
    private final ReviewJobQueue queue;
    private final AiCheck aiCheck;

    /** Checks that were interrupted by a restart run again. */
    @EventListener(ApplicationReadyEvent.class)
    public void recover() {
        queue.requeueUnfinished();
    }

    @Scheduled(fixedDelay = 1000)
    public void work() {
        if (!aiCheck.enabled()) {
            return;
        }
        try {
            while (aiReviewService.processNext()) {
                // next one
            }
        } catch (RuntimeException failure) {  // database briefly away, or one check failed: try again later
            log.error("AI review failed, will retry", failure);
        }
    }
}
