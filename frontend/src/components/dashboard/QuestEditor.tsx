import { useEffect, useRef } from 'react'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'
import type { Category, Quest, QuestStatus, Schedule } from '../../mocks/dashboardData'
import { CATEGORY, SCHEDULES } from '../../mocks/dashboardData'
import { Sparkline } from './Figures'

type Props = {
  draft: Quest
  isNew: boolean
  dirty: boolean
  picking: boolean
  onChange: (patch: Partial<Quest>) => void
  onStartPick: () => void
  onBack: () => void
  onSave: (status?: QuestStatus) => void
  onToggleStatus: () => void
}

/** Create and edit a quest. The map and the phone preview update while you type. */
export function QuestEditor({ draft, isNew, dirty, picking, onChange, onStartPick, onBack, onSave, onToggleStatus }: Props) {
  const title = useRef<HTMLInputElement>(null)
  const anywhere = draft.place === null && !picking
  const valid = draft.title.trim().length >= 3 && (draft.place !== null || anywhere)
  const share = draft.scans ? draft.completions / draft.scans : 0

  useEffect(() => {
    if (isNew) title.current?.focus()
  }, [isNew])

  return (
    <div className="panel-inner editor">
      <header className="editor-head">
        <button type="button" className="back" onClick={onBack}>
          <Icon name="back" size={16} /> Quests
        </button>
        {!isNew && draft.status !== 'draft' && (
          <button type="button" className={`state-toggle ${draft.status === 'live' ? 'is-live' : ''}`} onClick={onToggleStatus}>
            <span className="state-knob" />
            <span className="state-text">{draft.status === 'live' ? 'Live' : 'Paused'}</span>
          </button>
        )}
        {(isNew || draft.status === 'draft') && <span className="state state--draft">{isNew ? 'New' : 'Draft'}</span>}
      </header>

      <h2 className="editor-title">
        {isNew ? (
          <>
            New <em>quest</em>
          </>
        ) : (
          <>
            Edit <em>quest</em>
          </>
        )}
      </h2>

      {!isNew && draft.scans > 0 && (
        <div className="editor-stats">
          <span>
            <strong>{formatFull(draft.completions)}</strong> done
          </span>
          <span>
            <strong>{Math.round(share * 100)} %</strong> of {formatFull(draft.scans)} scans
          </span>
          <Sparkline values={draft.trend} width={84} height={26} />
        </div>
      )}

      <div className="editor-body">
        <label className="field">
          <span>Quest</span>
          <input
            ref={title}
            value={draft.title}
            maxLength={60}
            placeholder="e.g. Say “Servus” on the Ratschbankerl"
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </label>

        <label className="field">
          <span>
            What people read after scanning <small>{draft.instruction.length}/160</small>
          </span>
          <textarea
            value={draft.instruction}
            maxLength={160}
            rows={3}
            placeholder="One or two friendly sentences. What exactly should people do?"
            onChange={(e) => onChange({ instruction: e.target.value })}
          />
        </label>

        <div className="field">
          <span>Kind</span>
          <div className="kinds">
            {(Object.keys(CATEGORY) as Category[]).map((c) => (
              <button
                key={c}
                type="button"
                className={`kind ${draft.category === c ? 'is-active' : ''}`}
                style={{ ['--c' as string]: CATEGORY[c].color }}
                aria-pressed={draft.category === c}
                onClick={() => onChange({ category: c })}
              >
                <span className="kind-icon" style={{ color: CATEGORY[c].glyph }}>
                  <Icon name={c} size={14} strokeWidth={2.4} />
                </span>
                {CATEGORY[c].label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span>Where</span>
          <div className="segmented segmented--full">
            <button type="button" className={!anywhere ? 'is-active' : ''} onClick={onStartPick}>
              At a place
            </button>
            <button type="button" className={anywhere ? 'is-active' : ''} onClick={() => onChange({ place: null })}>
              Anywhere
            </button>
          </div>
          {!anywhere && (
            <>
              <div className={`place ${draft.place ? 'has-place' : ''} ${picking ? 'is-picking' : ''}`}>
                <Icon name="pin" size={16} />
                <div>
                  {draft.place ? (
                    <>
                      <strong>{draft.place.name}</strong>
                      <small>{draft.place.source ?? 'Drag the pin on the map to fine-tune'}</small>
                    </>
                  ) : (
                    <>
                      <strong>Click on the map</strong>
                      <small>or pick a Ratschbankerl or fountain from open data</small>
                    </>
                  )}
                </div>
                {draft.place && !picking && (
                  <button type="button" className="link" onClick={onStartPick}>
                    Move
                  </button>
                )}
              </div>
              {draft.place && (
                <label className="range">
                  <span>
                    Stickers count within <strong>{draft.radius} m</strong>
                  </span>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={10}
                    value={draft.radius || 50}
                    onChange={(e) => onChange({ radius: Number(e.target.value) })}
                  />
                </label>
              )}
            </>
          )}
        </div>

        <div className="field">
          <span>When</span>
          <div className="segmented segmented--full">
            {(Object.keys(SCHEDULES) as Schedule[]).map((s) => (
              <button key={s} type="button" className={draft.schedule === s ? 'is-active' : ''} onClick={() => onChange({ schedule: s })}>
                {SCHEDULES[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="switch">
            <input
              type="checkbox"
              checked={draft.goal !== null}
              onChange={(e) => onChange({ goal: e.target.checked ? { label: 'Our goal for Munich', target: 1000, unit: 'quests' } : null })}
            />
            <span className="switch-track" />
            <span>
              Count towards a shared goal <small>Everyone sees the city progress, never a ranking</small>
            </span>
          </label>
          {draft.goal && (
            <div className="goal-fields">
              <input value={draft.goal.label} onChange={(e) => onChange({ goal: { ...draft.goal!, label: e.target.value } })} aria-label="Goal name" />
              <input
                type="number"
                min={1}
                value={draft.goal.target}
                onChange={(e) => onChange({ goal: { ...draft.goal!, target: Number(e.target.value) } })}
                aria-label="Goal target"
              />
              <input value={draft.goal.unit} onChange={(e) => onChange({ goal: { ...draft.goal!, unit: e.target.value } })} aria-label="Goal unit" />
            </div>
          )}
        </div>
      </div>

      <footer className="editor-foot">
        {isNew || draft.status === 'draft' ? (
          <>
            <button type="button" className="btn btn-ghost" disabled={!valid} onClick={() => onSave('draft')}>
              Save draft
            </button>
            <button type="button" className="btn btn-primary" disabled={!valid} onClick={() => onSave('live')}>
              Publish
            </button>
          </>
        ) : (
          <>
            <span className="unsaved">{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
            <button type="button" className="btn btn-primary" disabled={!dirty || !valid} onClick={() => onSave()}>
              Save changes
            </button>
          </>
        )}
      </footer>
    </div>
  )
}
