package de.naduda.features.moderation.config;

import java.time.Duration;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.github.kagkarlsson.scheduler.task.FailureHandler;
import com.github.kagkarlsson.scheduler.task.Task;
import com.github.kagkarlsson.scheduler.task.TaskDescriptor;
import com.github.kagkarlsson.scheduler.task.helper.Tasks;

import de.naduda.features.moderation.service.AiReviewService;

/**
 * The background job that lets the AI look at one submission. The library db-scheduler keeps the
 * jobs in the database, runs them, tries a failed one again after a growing pause and revives
 * those a crash interrupted.
 */
@Configuration
public class AiReviewJob {

    /** One job per review: the review's id is the job's instance id. */
    public static final TaskDescriptor<Void> DESCRIPTOR = TaskDescriptor.of("ai-review");

    private static final Duration FIRST_RETRY_AFTER = Duration.ofSeconds(5);

    @Bean
    Task<Void> aiReviewTask(AiReviewService aiReviewService) {
        return Tasks.oneTime(DESCRIPTOR)
                .onFailure(new FailureHandler.ExponentialBackoffFailureHandler<Void>(FIRST_RETRY_AFTER))
                .execute((instance, context) -> aiReviewService.review(Long.valueOf(instance.getId())));
    }
}
