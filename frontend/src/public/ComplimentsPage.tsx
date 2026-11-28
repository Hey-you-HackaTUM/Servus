import { getState } from '../api/client'
import { usePolling } from '../hooks/usePolling'
import { COMPLIMENT_IDEAS } from './challenges'
import { EntryForm } from './EntryForm'
import { EntryList } from './EntryList'
import { Shell } from './Shell'

export function ComplimentsPage() {
  const { data, offline, refresh } = usePolling(getState)
  return (
    <Shell slug="compliments" paused={data?.compliments.paused} offline={offline}>
      <EntryForm challenge="compliments" label="Your compliment" placeholder="To whoever reads this: …" ideas={COMPLIMENT_IDEAS} />
      <h2>
        For <em>you</em>
      </h2>
      <EntryList entries={data?.compliments.entries ?? []} reaction="Hey, you too!" empty="The board is still empty. Start it." onReacted={refresh} />
    </Shell>
  )
}
