package de.naduda.features.moderation;

import java.util.List;

import javax.sql.DataSource;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.datasource.TransactionAwareDataSourceProxy;

import com.github.kagkarlsson.scheduler.task.Task;
import com.github.kagkarlsson.scheduler.testhelper.ManualScheduler;
import com.github.kagkarlsson.scheduler.testhelper.SettableClock;
import com.github.kagkarlsson.scheduler.testhelper.TestHelper;

/**
 * Replaces the job scheduler by one that runs jobs only on request, so tests decide when the AI
 * looks at a submission. Use with db-scheduler.enabled=false. Like the real one it stores a job in
 * the transaction that schedules it.
 */
@TestConfiguration(proxyBeanMethods = false)
public class ManualJobsConfiguration {

    @Bean
    ManualScheduler manualScheduler(DataSource dataSource, List<Task<?>> tasks) {
        return TestHelper.createManualScheduler(new TransactionAwareDataSourceProxy(dataSource), tasks)
                .clock(new SettableClock())
                .build();
    }
}
