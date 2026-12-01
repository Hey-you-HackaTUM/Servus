import type { TextAnswerResults, TextAnswerSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { TextAnswerForm } from '../../components/TextAnswerForm'

/** The compliment board on the phone: a few kind words that pass a review before they land on the wall. */
export default function ComplimentPage({ challenge }: DesignProps<TextAnswerSettings, TextAnswerResults>) {
  return (
    <ChallengeCard challenge={challenge}>
      <TextAnswerForm slug={challenge.slug} label={challenge.title} placeholder="e.g. the people, the food, the 3 AM energy…" again="Write another one" />
    </ChallengeCard>
  )
}
