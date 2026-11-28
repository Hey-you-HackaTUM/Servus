import { useState } from 'react'
import { isChallenge } from '../../hooks/useChallenges'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'
import type { Quest, QuestStatus } from '../../mocks/dashboardData'
import { MECHANICS } from '../../mocks/dashboardData'
import { Ring } from './Ring'

type Filter = 'all' | QuestStatus

type Props = {
  quests: Quest[]
  hoveredId: string | null
  onHover: (id: string | null) => void
  onEdit: (id: string) => void
  onToggle: (id: string) => void
  onNew: () => void
}

const LABEL: Record<QuestStatus, string> = { live: 'Live', draft: 'Draft', paused: 'Paused' }

/** The core of the desk: every quest, its state, and the two most common actions. */
export function QuestPanel({ quests, hoveredId, onHover, onEdit, onToggle, onNew }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const counts = { all: quests.length, live: 0, draft: 0, paused: 0 }
  quests.forEach((q) => counts[q.status]++)

  const order: Record<QuestStatus, number> = { draft: 0, live: 1, paused: 2 }
  const visible = quests
    .filter((q) => filter === 'all' || q.status === filter)
    .filter((q) => `${q.title} ${q.place?.name ?? 'anywhere'}`.toLowerCase().includes(query.trim().toLowerCase()))
    // the three real challenges stay on top
    .sort((a, b) => Number(isChallenge(b.id)) - Number(isChallenge(a.id)) || order[a.status] - order[b.status] || b.completions - a.completions)

  return (
    <div className="panel-inner">
      <header className="panel-head">
        <h2>
          Your <em>quests</em>
        </h2>
        <button type="button" className="btn btn-primary" onClick={onNew}>
          <Icon name="plus" size={16} /> New quest
        </button>
      </header>

      <div className="search">
        <Icon name="search" size={15} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search quests or places" aria-label="Search quests" />
      </div>

      <div className="filters" role="tablist" aria-label="Filter by status">
        {(['all', 'live', 'draft', 'paused'] as Filter[]).map((f) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : LABEL[f]} <span>{counts[f]}</span>
          </button>
        ))}
      </div>

      <ul className="quest-list">
        {visible.map((q) => {
          const live = q.status === 'live'
          const share = q.scans ? q.completions / q.scans : 0
          return (
            <li
              key={q.id}
              className={`quest-row ${q.id === hoveredId ? 'is-hover' : ''}`}
              onMouseEnter={() => onHover(q.id)}
              onMouseLeave={() => onHover(null)}
            >
              <button type="button" className="quest-open" onClick={() => onEdit(q.id)}>
                <Ring share={live ? share : 0} color="#15171E" size={40} stroke={3.5}>
                  <span className={`ring-icon ${live ? '' : 'is-off'}`}>
                    <Icon name={q.category} size={15} strokeWidth={2.3} />
                  </span>
                </Ring>
                <span className="quest-text">
                  <strong>{q.title}</strong>
                  <span>
                    {MECHANICS[q.mechanic].label} · {q.place ? q.place.name : 'Anywhere'}
                    {live && <> · {formatFull(q.completions)} done</>}
                  </span>
                </span>
              </button>
              {q.status === 'draft' ? (
                <span className="state state--draft">Draft</span>
              ) : (
                <button
                  type="button"
                  className={`state-toggle ${live ? 'is-live' : ''}`}
                  onClick={() => onToggle(q.id)}
                  aria-label={live ? `Pause ${q.title}` : `Resume ${q.title}`}
                  title={live ? 'Live · click to pause' : 'Paused · click to resume'}
                >
                  <span className="state-knob" />
                  <span className="state-text">{live ? 'Live' : 'Paused'}</span>
                </button>
              )}
            </li>
          )
        })}
        {visible.length === 0 && <li className="list-empty">No quests match.</li>}
      </ul>
    </div>
  )
}
