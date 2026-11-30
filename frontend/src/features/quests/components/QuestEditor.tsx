import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { defaultConfig } from '../lib/quest'
import type { Mechanic, MechanicConfig, Quest, QuestPlace, QuestStatus } from '../lib/quest'
import { StickerList } from '../../tags/components/StickerList'
import { CategoryPicker } from './editor/CategoryPicker'
import { EditorFooter } from './editor/EditorFooter'
import { EditorHeader } from './editor/EditorHeader'
import { EditorStats } from './editor/EditorStats'
import { EditorTitle } from './editor/EditorTitle'
import { GoalField } from './editor/GoalField'
import { MechanicPicker } from './editor/MechanicPicker'
import { MechanicSetup } from './editor/MechanicSetup'
import { ModerationNote } from './editor/ModerationNote'
import { PlaceField } from './editor/PlaceField'
import { SchedulePicker } from './editor/SchedulePicker'

const TITLE_MIN = 3 // a quest needs at least this much of a title to be saved
const TITLE_MAX = 60
const INSTRUCTION_MAX = 160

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
  onSetPlace: (place: QuestPlace) => void
  status?: ReactNode // replaces the mock numbers for the real challenges
  memes?: ReactNode // upload and manage pictures, for the real meme battle
}

/** Create and edit a quest. The map updates while you type. */
export function QuestEditor({ draft, isNew, dirty, picking, onChange, onStartPick, onAtPlace, onAnywhere, onBack, onSave, onToggleStatus, onPreview, onSetPlace, status, memes }: Props) {
  const title = useRef<HTMLInputElement>(null)
  const anywhere = draft.place === null && !picking
  const valid = draft.title.trim().length >= TITLE_MIN && (draft.place !== null || anywhere)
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
      <EditorHeader isNew={isNew} status={draft.status} onBack={onBack} onToggleStatus={onToggleStatus} />
      <EditorTitle isNew={isNew} onPreview={onPreview} />

      {status}
      {!status && !isNew && draft.scans > 0 && <EditorStats quest={draft} />}

      <div className="editor-body">
        <MechanicPicker value={draft.mechanic} onPick={pickMechanic} />

        <label className="field">
          <span>Quest</span>
          <input
            ref={title}
            value={draft.title}
            maxLength={TITLE_MAX}
            placeholder="e.g. Say “Servus” on the Ratschbankerl"
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </label>

        <label className="field">
          <span>
            What people read after scanning <small>{draft.instruction.length}{`/${INSTRUCTION_MAX}`}</small>
          </span>
          <textarea
            value={draft.instruction}
            maxLength={INSTRUCTION_MAX}
            rows={3}
            placeholder="One or two friendly sentences. What exactly should people do?"
            onChange={(e) => onChange({ instruction: e.target.value })}
          />
        </label>

        {draft.mechanic !== 'checkin' && <MechanicSetup mechanic={draft.mechanic} config={cfg} onChange={setCfg} memes={memes} />}
        <ModerationNote mechanic={draft.mechanic} />
        <CategoryPicker value={draft.category} onPick={(category) => onChange({ category })} />
        <PlaceField
          place={draft.place}
          radius={draft.radius}
          picking={picking}
          anywhere={anywhere}
          onAtPlace={onAtPlace}
          onAnywhere={onAnywhere}
          onStartPick={onStartPick}
          onSetPlace={onSetPlace}
          onRadius={(radius) => onChange({ radius })}
        />
        <StickerList key={draft.id} questId={draft.id} isNew={isNew} place={draft.place?.name} />
        <SchedulePicker value={draft.schedule} onPick={(schedule) => onChange({ schedule })} />
        <GoalField goal={draft.goal} onChange={(goal) => onChange({ goal })} />
      </div>

      <EditorFooter isNew={isNew} status={draft.status} dirty={dirty} valid={valid} onSave={onSave} />
    </div>
  )
}
