import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CATEGORY, MECHANICS, SCHEDULES, defaultConfig } from '../../domain/quest'
import type { Category, Mechanic, MechanicConfig, Quest, QuestStatus, Schedule } from '../../domain/quest'
import { formatFull } from '../../lib/format'
import { searchAddress } from '../../lib/geocode'
import type { AddressHit } from '../../lib/geocode'
import { Icon } from '../../lib/icons'
import { IMAGE_SETS } from '../../mocks/dashboardData'
import { Sparkline } from './Figures'
import { StickerList } from './StickerList'
import type { PlaceDraft } from './QuestMap'

type Props = {
  draft: Quest
  isNew: boolean
  dirty: boolean
  picking: boolean
  onChange: (patch: Partial<Quest>) => void
  onStartPick: () => void
  onAtPlace: () => void
  onAnywhere: () => void
  onBack: () => void
  onSave: (status?: QuestStatus) => void
  onToggleStatus: () => void
  onPreview: () => void
  onSetPlace: (place: PlaceDraft) => void
  status?: ReactNode // replaces the mock numbers for the real challenges
  memes?: ReactNode // upload and manage pictures, for the real meme battle
}

/** Create and edit a quest. The map and the phone preview update while you type. */
export function QuestEditor({ draft, isNew, dirty, picking, onChange, onStartPick, onAtPlace, onAnywhere, onBack, onSave, onToggleStatus, onPreview, onSetPlace, status, memes }: Props) {
  const title = useRef<HTMLInputElement>(null)
  const anywhere = draft.place === null && !picking
  const valid = draft.title.trim().length >= 3 && (draft.place !== null || anywhere)
  const share = draft.scans ? draft.completions / draft.scans : 0
  const cfg = draft.config
  const setCfg = (patch: Partial<MechanicConfig>) => onChange({ config: { ...cfg, ...patch } })
  const pickMechanic = (mechanic: Mechanic) => {
    if (mechanic === draft.mechanic) return
    // keep the question when switching between blocks that have one
    onChange({ mechanic, config: { ...defaultConfig(mechanic), question: cfg.question } })
  }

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

      <div className="editor-title-row">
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
        <button type="button" className="link preview-link" onClick={onPreview}>
          Citizen view <Icon name="external" size={13} />
        </button>
      </div>

      {status}
      {!status && !isNew && draft.scans > 0 && (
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
        <div className="field">
          <span>What do people do?</span>
          <div className="blocks">
            {(Object.keys(MECHANICS) as Mechanic[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`block ${draft.mechanic === m ? 'is-active' : ''}`}
                aria-pressed={draft.mechanic === m}
                onClick={() => pickMechanic(m)}
              >
                <span className="block-icon">
                  <Icon name={MECHANICS[m].icon} size={16} strokeWidth={2.3} />
                </span>
                <strong>{MECHANICS[m].label}</strong>
                <small>{MECHANICS[m].blurb}</small>
              </button>
            ))}
          </div>
        </div>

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

        {draft.mechanic !== 'checkin' && (
          <div className="field block-setup">
            {(draft.mechanic === 'text' || draft.mechanic === 'poll' || draft.mechanic === 'meme' || draft.mechanic === 'ranking') && (
              <label className="field">
                <span>{draft.mechanic === 'meme' ? 'Theme of this round' : 'Question'}</span>
                <input
                  value={cfg.question}
                  maxLength={80}
                  placeholder={
                    draft.mechanic === 'poll'
                      ? 'e.g. Best Biergarten in Munich?'
                      : draft.mechanic === 'meme'
                        ? 'e.g. What makes Munich Munich?'
                        : draft.mechanic === 'ranking'
                          ? 'e.g. Which spot is more beautiful?'
                          : 'e.g. Your favourite spot in Giesing?'
                  }
                  onChange={(e) => setCfg({ question: e.target.value })}
                />
              </label>
            )}

            {draft.mechanic === 'poll' && (
              <div className="field">
                <span>Answers</span>
                <div className="options">
                  {cfg.options.map((option, i) => (
                    <div key={i} className="option">
                      <span className="option-key">{String.fromCharCode(65 + i)}</span>
                      <input
                        value={option}
                        maxLength={40}
                        placeholder={`Answer ${String.fromCharCode(65 + i)}`}
                        onChange={(e) => setCfg({ options: cfg.options.map((o, j) => (j === i ? e.target.value : o)) })}
                      />
                      {cfg.options.length > 2 && (
                        <button
                          type="button"
                          className="icon-btn icon-btn--small"
                          aria-label="Remove answer"
                          onClick={() => setCfg({ options: cfg.options.filter((_, j) => j !== i) })}
                        >
                          <Icon name="x" size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  {cfg.options.length < 4 && (
                    <button type="button" className="link" onClick={() => setCfg({ options: [...cfg.options, ''] })}>
                      <Icon name="plus" size={13} /> Add answer
                    </button>
                  )}
                </div>
              </div>
            )}

            {draft.mechanic === 'relay' && (
              <label className="field">
                <span>
                  First message <small>shown until someone leaves one</small>
                </span>
                <textarea
                  value={cfg.starter}
                  rows={2}
                  maxLength={140}
                  placeholder="e.g. Servus! I sat here with a coffee this morning. Your turn."
                  onChange={(e) => setCfg({ starter: e.target.value })}
                />
              </label>
            )}

            {draft.mechanic === 'ranking' && (
              <div className="field">
                <span>
                  Pictures to rank <small>a set you provide, no uploads</small>
                </span>
                <div className="image-sets">
                  {Object.entries(IMAGE_SETS).map(([id, set]) => (
                    <button
                      key={id}
                      type="button"
                      className={`image-set ${cfg.imageSet === id ? 'is-active' : ''}`}
                      aria-pressed={cfg.imageSet === id}
                      onClick={() => setCfg({ imageSet: id })}
                    >
                      <strong>{set.label}</strong>
                      <small>
                        {set.items.length} pictures · {set.source}
                      </small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {draft.mechanic === 'meme' &&
              (memes ?? (
                <p className="block-note">
                  People tap the funnier of two memes. Picture uploads work in “Meme of hackaTUM” for now: new quests are not
                  connected to the backend yet.
                </p>
              ))}
          </div>
        )}

        <p className={`moderation ${MECHANICS[draft.mechanic].moderated ? 'is-moderated' : ''}`}>
          <Icon name={MECHANICS[draft.mechanic].moderated ? 'inbox' : 'check'} size={14} />
          {MECHANICS[draft.mechanic].moderated
            ? draft.mechanic === 'meme'
              ? 'Visitor uploads are checked before anyone can vote on them. See Moderation.'
              : 'Answers are checked before anyone sees them. See Moderation.'
            : draft.mechanic === 'ranking'
              ? 'Only pictures you provide, so there is nothing to moderate.'
              : 'No free text, so there is nothing to moderate.'}
        </p>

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
            <button type="button" className={!anywhere ? 'is-active' : ''} aria-pressed={!anywhere} onClick={onAtPlace}>
              <Icon name="pin" size={14} /> At a place
            </button>
            <button type="button" className={anywhere ? 'is-active' : ''} aria-pressed={anywhere} onClick={onAnywhere}>
              <Icon name="target" size={14} /> Anywhere
            </button>
          </div>
          {anywhere && (
            <p className="where-note">
              No fixed spot: people do it wherever they are. Every sticker in Munich can lead to this quest.
            </p>
          )}
          {!anywhere && (
            <>
              <AddressSearch
                onSelect={(hit) =>
                  onSetPlace({ name: hit.label, position: hit.position, address: hit.address, source: 'Address search' })
                }
              />
              <div className={`place ${draft.place ? 'has-place' : ''} ${picking ? 'is-picking' : ''}`}>
                <Icon name="pin" size={16} />
                <div>
                  {draft.place ? (
                    <>
                      <strong>{draft.place.name}</strong>
                      {draft.place.address && <small className="place-address">{draft.place.address}</small>}
                      <small>{draft.place.source ?? 'Drag the pin on the map to fine-tune'}</small>
                    </>
                  ) : (
                    <>
                      <strong>Search an address or click on the map</strong>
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

        <StickerList key={draft.id} questId={draft.id} isNew={isNew} place={draft.place?.name} />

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

/** Address search (Photon / OpenStreetMap), limited to Munich, with suggestions while typing. */
function AddressSearch({ onSelect }: { onSelect: (hit: AddressHit) => void }) {
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<AddressHit[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const q = query.trim()
    if (q.length < 3) return
    const controller = new AbortController()
    const t = setTimeout(() => {
      searchAddress(q, controller.signal)
        .then((result) => {
          setHits(result)
          setOpen(true)
        })
        .catch(() => {})
    }, 300)
    return () => {
      clearTimeout(t)
      controller.abort()
    }
  }, [query])

  const choose = (hit: AddressHit) => {
    onSelect(hit)
    setQuery('')
    setHits([])
    setOpen(false)
  }

  return (
    <div className="address">
      <div className="address-input">
        <Icon name="search" size={15} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(hits.length > 0)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && hits[0]) choose(hits[0])
            if (e.key === 'Escape') setOpen(false)
          }}
          placeholder="Address or place, e.g. Marienplatz 8"
          aria-label="Search an address in Munich"
        />
      </div>
      {open && query.trim().length >= 3 && (
        <ul className="address-hits" role="listbox">
          {hits.length === 0 && <li className="address-empty">No address found in Munich</li>}
          {hits.map((hit, i) => (
            <li key={`${hit.label}-${i}`}>
              <button type="button" role="option" aria-selected={i === 0} onClick={() => choose(hit)}>
                <Icon name="pin" size={14} />
                <span>
                  <strong>{hit.label}</strong>
                  <small>{hit.address}</small>
                </span>
              </button>
            </li>
          ))}
          <li className="address-credit">Addresses: OpenStreetMap via Photon</li>
        </ul>
      )}
    </div>
  )
}
