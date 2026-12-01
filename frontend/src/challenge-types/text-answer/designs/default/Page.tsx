import type { TextAnswerResults, TextAnswerSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { TextAnswerForm } from '../../components/TextAnswerForm'

/** A text answer in the plain look: read the question, write a few words. */
export default function TextAnswerPage({ challenge }: DesignProps<TextAnswerSettings, TextAnswerResults>) {
  return (
    <ChallengeCard challenge={challenge}>
      <TextAnswerForm slug={challenge.slug} label={challenge.title} placeholder="Your answer…" again="Write another one" />
    </ChallengeCard>
  )
}
