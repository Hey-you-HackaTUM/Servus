import { useEffect, useState } from 'react'
import { resolveTag } from '../../api/generated/tags/tags'
import { countScan } from '../../api/tags'
import { ApiError } from '../../api/http'
import { Icon } from '../../lib/icons'
import { readPreview } from '../../lib/preview'
import type { Quest } from '../../mocks/dashboardData'
import { STICKER_QUEST, quests } from '../../mocks/dashboardData'
import { CitizenPage } from './CitizenPage'
import './citizen.css'

// A scanned sticker: <host>/<code>. The backend says which quest the code opens (see api/tags.ts);
// the quest's building block is the template the page shows.

type State =
  | { status: 'loading' }
  | { status: 'ready'; quest: Quest; place?: string; demo: boolean }
  | { status: 'unknown' }

const findQuest = (id: string | undefined) => (id ? quests.find((q) => q.id === id) : undefined)

function initial(code: string, questId: string | null): State {
  if (code.toUpperCase() === 'PREVIEW') {
    const preview = readPreview()
    return preview ? { status: 'ready', quest: preview, demo: false } : { status: 'unknown' }
  }
  const demo = findQuest(questId ?? undefined) // ?q=<quest> shows any quest, with the demo switcher
  if (demo) return { status: 'ready', quest: demo, demo: true }
  return { status: 'loading' }
}

export function StickerPage({ code, questId }: { code: string; questId: string | null }) {
  const [state, setState] = useState<State>(() => initial(code, questId))
  const loading = state.status === 'loading'

  useEffect(() => {
    if (!loading) return
    const ctrl = new AbortController()
    resolveTag(encodeURIComponent(code), { signal: ctrl.signal })
      .then((tag) => {
        const quest = findQuest(tag.quest)
        setState(quest ? { status: 'ready', quest, place: tag.label || undefined, demo: false } : { status: 'unknown' })
        if (quest) countScan(tag.id)
      })
      .catch((err) => {
        if (ctrl.signal.aborted) return
        if (err instanceof ApiError && (err.status === 404 || err.status === 422)) return setState({ status: 'unknown' })
        // Backend not reachable (e.g. a static demo): fall back to the built-in demo stickers.
        const quest = findQuest(STICKER_QUEST[code.toUpperCase()])
        setState(quest ? { status: 'ready', quest, demo: false } : { status: 'unknown' })
      })
    return () => ctrl.abort()
  }, [code, loading])

  if (state.status === 'ready') return <CitizenPage sticker={code} quest={state.quest} place={state.place} demo={state.demo} />

  return (
    <div className="citizen">
      <main className="c-phone">
        <header className="c-top">
          <span className="c-say">Servus!</span>
        </header>
        {state.status === 'unknown' && (
          <section className="c-card">
            <span className="c-pill">
              <Icon name="qr" size={12} strokeWidth={2.6} /> Sticker {code.toUpperCase()}
            </span>
            <h1 className="c-title">This sticker is taking a break</h1>
            <p className="c-lead">Maybe its challenge is over, or it moved. Look around: there are more Servus stickers out there.</p>
          </section>
        )}
      </main>
    </div>
  )
}
