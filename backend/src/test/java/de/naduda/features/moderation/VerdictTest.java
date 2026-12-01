package de.naduda.features.moderation;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import de.naduda.features.moderation.model.AiCategory;
import de.naduda.features.moderation.model.AiDecision;
import de.naduda.features.moderation.model.Verdict;

class VerdictTest {

    @Test
    void aConsistentVerdictStaysAsItIs() {
        Verdict approve = new Verdict(AiDecision.APPROVE, AiCategory.NONE, "Friendly.");
        Verdict reject = new Verdict(AiDecision.REJECT, AiCategory.INSULT, "Insults someone.");
        Verdict unsure = new Verdict(AiDecision.UNSURE, AiCategory.NONE, "Could be an inside joke.");

        assertThat(approve.settled()).isEqualTo(approve);
        assertThat(reject.settled()).isEqualTo(reject);
        assertThat(unsure.settled()).isEqualTo(unsure);
    }

    @Test
    void aVerdictThatContradictsItselfIsNotAClearCase() {
        Verdict approvedWithAProblem = new Verdict(AiDecision.APPROVE, AiCategory.INSULT, "Fine, but rude.");
        Verdict rejectedWithoutOne = new Verdict(AiDecision.REJECT, AiCategory.NONE, "No.");

        assertThat(approvedWithAProblem.settled()).isEqualTo(new Verdict(AiDecision.UNSURE, AiCategory.OTHER, "Fine, but rude."));
        assertThat(rejectedWithoutOne.settled().decision()).isEqualTo(AiDecision.UNSURE);
    }

    @Test
    void anIncompleteVerdictIsNoAnswer() {
        assertThat(new Verdict(AiDecision.APPROVE, null, "Friendly.").settled().category()).isEqualTo(AiCategory.UNAVAILABLE);
        assertThat(new Verdict(null, AiCategory.NONE, "Friendly.").settled().decision()).isEqualTo(AiDecision.UNSURE);
        assertThat(new Verdict(AiDecision.REJECT, AiCategory.UNAVAILABLE, "?").settled().decision()).isEqualTo(AiDecision.UNSURE);
    }

    @Test
    void aLongReasonIsCut() {
        Verdict verdict = new Verdict(AiDecision.REJECT, AiCategory.SPAM, "x".repeat(500));

        assertThat(verdict.settled().reason()).hasSize(300);
    }
}
