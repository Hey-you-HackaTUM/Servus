import type { QuestStatus } from '../../lib/quest'
import { Icon } from '../../../../shared/ui/Icon'

type Props = { isNew: boolean; status: QuestStatus; onBack: () => void; onToggleStatus: () => void }

/** Back to the list, and the state of the quest: a live/paused switch, or a badge while it is new or a draft. */
export function EditorHeader({ isNew, status, onBack, onToggleStatus }: Props) {
  return (
    <header className="editor-head">
      <button type="button" className="back" onClick={onBack}>
        <Icon name="back" size={16} /> Quests
      </button>
      {!isNew && status !== 'draft' && (
        <button type="button" className={`state-toggle ${status === 'live' ? 'is-live' : ''}`} onClick={onToggleStatus}>
          <span className="state-knob" />
          <span className="state-text">{status === 'live' ? 'Live' : 'Paused'}</span>
        </button>
      )}
      {(isNew || status === 'draft') && <span className="state state--draft">{isNew ? 'New' : 'Draft'}</span>}
    </header>
  )
}
