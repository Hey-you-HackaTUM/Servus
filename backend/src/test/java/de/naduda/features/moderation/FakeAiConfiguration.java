package de.naduda.features.moderation;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/** Puts the fake in front of the real AI check, so tests never call an AI service. */
@TestConfiguration(proxyBeanMethods = false)
public class FakeAiConfiguration {

    @Bean
    @Primary
    FakeAiCheck fakeAiCheck() {
        return new FakeAiCheck();
    }
}
