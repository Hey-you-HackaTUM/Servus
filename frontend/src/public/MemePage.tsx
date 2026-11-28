import { getState } from '../api/client'
import { usePolling } from '../hooks/usePolling'
import { MEME_PROMPT } from './challenges'
import { EntryForm } from './EntryForm'
import { EntryList } from './EntryList'
import { Shell } from './Shell'

export function MemePage() {
  const { data, offline, refresh } = usePolling(getState)
  return (
    <Shell slug="meme" paused={data?.meme.paused} offline={offline}>
      <p className="card card--blue prompt">{MEME_PROMPT}</p>
      <EntryForm challenge="meme" label="Your punchline" placeholder="Me, whispering: don’t touch anything." />
      <h2>
        Fresh <em>punchlines</em>
      </h2>
      <EntryList entries={data?.meme.entries ?? []} reaction="Ha!" empty="No punchline yet. Yours could be the first." onReacted={refresh} />
    </Shell>
  )
}
