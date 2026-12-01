import type { PollResults, PollSettings } from '../../../../api/generated/model'
import { ChallengeCard } from '../../../../features/challenges/components/ChallengeCard'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { PollVote } from '../../components/PollVote'

/** A poll in the plain look: choose an option, see the results. */
export default function PollPage({ challenge, results }: DesignProps<PollSettings, PollResults>) {
  return (
    <ChallengeCard challenge={challenge}>
      <PollVote slug={challenge.slug} results={results} />
    </ChallengeCard>
  )
}
