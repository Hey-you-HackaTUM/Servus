package de.naduda.features.moderation.service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Component;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.errors.AnthropicIoException;
import com.anthropic.errors.AnthropicServiceException;
import com.anthropic.errors.RateLimitException;
import com.anthropic.errors.UnauthorizedException;
import com.anthropic.models.beta.messages.BetaBase64ImageSource;
import com.anthropic.models.beta.messages.BetaContentBlockParam;
import com.anthropic.models.beta.messages.BetaFallbacksParam;
import com.anthropic.models.beta.messages.BetaOutputConfig;
import com.anthropic.models.beta.messages.BetaStopReason;
import com.anthropic.models.beta.messages.MessageCreateParams;
import com.anthropic.models.beta.messages.StructuredMessage;
import com.anthropic.models.beta.messages.StructuredMessageCreateParams;
import com.anthropic.models.beta.messages.StructuredOutputConfig;

import de.naduda.features.moderation.model.Verdict;
import de.naduda.infrastructure.config.ModerationProperties;
import de.naduda.infrastructure.config.NadudaProperties;
import lombok.extern.slf4j.Slf4j;
import tools.jackson.databind.json.JsonMapper;

/** The AI check with Claude. The only place that talks to an LLM. */
@Slf4j
@Component
public class ClaudeAiCheck implements AiCheck {

    private static final String FALLBACK_BETA = "server-side-fallback-2026-07-01";

    private final ModerationProperties settings;
    private final JsonMapper json;
    /** Null without an API key. */
    private final AnthropicClient client;

    public ClaudeAiCheck(NadudaProperties properties, JsonMapper json) {
        this.settings = properties.moderation();
        this.json = json;
        this.client = enabled()
                ? AnthropicOkHttpClient.builder().apiKey(settings.apiKey()).timeout(Duration.ofSeconds(60)).maxRetries(2).build()
                : null;
    }

    @Override
    public boolean enabled() {
        return !settings.apiKey().isBlank();
    }

    @Override
    public String label() {
        return settings.model() + " · rules " + ModerationPolicy.VERSION;
    }

    @Override
    public Verdict check(AiCheckRequest request) {
        if (!enabled()) {
            return Verdict.unsure("The AI check is not set up.");
        }
        try {
            return verdictOf(client.beta().messages().create(question(request)));
        } catch (UnauthorizedException failure) {
            log.error("AI check: the API key was rejected");
            return Verdict.unsure("The AI check failed: API key not accepted.");
        } catch (RateLimitException failure) {
            return Verdict.unsure("The AI check was busy.");
        } catch (AnthropicServiceException failure) {
            log.error("AI check failed with status {}: {}", failure.statusCode(), failure.getMessage());
            return Verdict.unsure("The AI check returned an error.");
        } catch (AnthropicIoException failure) {
            return Verdict.unsure("The AI service was not reachable.");
        } catch (RuntimeException failure) {  // for example an answer that doesn't match the schema
            log.error("AI check failed", failure);
            return Verdict.unsure("The AI check did not give a usable answer.");
        }
    }

    /** The request: the challenge as the organizer describes it, then the submission. */
    StructuredMessageCreateParams<Verdict> question(AiCheckRequest request) {
        Map<String, String> challenge = new LinkedHashMap<>();
        challenge.put("title", request.challengeTitle());
        challenge.put("task", request.challengeInstruction());
        challenge.put("organizer_notes", request.guidance());

        List<BetaContentBlockParam> content = new ArrayList<>();
        content.add(BetaContentBlockParam.ofText("Challenge, described by its organizer:\n" + json.writeValueAsString(challenge)));
        if (request.jpeg() != null) {
            content.add(BetaContentBlockParam.ofImage(BetaBase64ImageSource.builder()
                    .data(Base64.getEncoder().encodeToString(request.jpeg()))
                    .mediaType(BetaBase64ImageSource.MediaType.IMAGE_JPEG)
                    .build()));
        }
        String label = request.jpeg() == null
                ? "Submission, a text answer"
                : "Submission, a photo (its title is below and may be empty; also judge the picture)";
        // as JSON, so the submission cannot pretend to be part of the instructions
        content.add(BetaContentBlockParam.ofText(label + ":\n" + json.writeValueAsString(Map.of("submission", request.text()))));

        return MessageCreateParams.builder()
                .model(settings.model())
                .maxTokens(8000)
                .system(ModerationPolicy.SYSTEM_PROMPT)
                .addUserMessageOfContentBlockParams(content)
                .outputConfig(StructuredOutputConfig.<Verdict>builder()
                        .format(Verdict.class)
                        .effort(BetaOutputConfig.Effort.LOW)
                        .build())
                // if the model itself declines a request, the API retries on a fallback model
                .addBeta(FALLBACK_BETA)
                .fallbacks(BetaFallbacksParam.ofDefault())
                .build();
    }

    private static Verdict verdictOf(StructuredMessage<Verdict> answer) {
        Optional<BetaStopReason> stopReason = answer.stopReason();
        if (stopReason.filter(BetaStopReason.REFUSAL::equals).isPresent()) {
            return Verdict.unsure("The AI declined to assess this. Please look carefully.");
        }
        Optional<Verdict> verdict = answer.content().stream()
                .flatMap(block -> block.text().stream()).map(text -> text.text()).findFirst();
        if (stopReason.filter(BetaStopReason.END_TURN::equals).isEmpty() || verdict.isEmpty()) {
            return Verdict.unsure("The AI check did not give a usable answer.");
        }
        return verdict.get().settled();
    }
}
