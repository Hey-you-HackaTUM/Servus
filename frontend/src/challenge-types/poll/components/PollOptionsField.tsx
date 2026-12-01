import {
  createChallengeBodySettingsThreeOptionsItemLabelMax,
  createChallengeBodySettingsThreeOptionsMax,
  createChallengeBodySettingsThreeOptionsMin,
} from '../../../api/generated/admin/admin.zod'
import type { PollSettings } from '../../../api/generated/model'
import { Icon } from '../../../shared/ui/Icon'

type Props = { settings: PollSettings; onChange: (settings: PollSettings) => void }

/**
 * The answers of a poll, in the order people see them. An answer that already exists keeps its id, so
 * renaming it keeps its votes; removing it removes its votes too.
 */
export function PollOptionsField({ settings, onChange }: Props) {
  const options = settings.options ?? []
  const set = (changed: PollSettings['options']) => onChange({ ...settings, options: changed })
  return (
    <div className="field">
      <span>
        Answers <small>removing one removes its votes</small>
      </span>
      <div className="options">
        {options.map((option, i) => (
          // by position: a new answer has no id yet, and the list is never reordered
          <div key={i} className="option">
            <span className="option-key">{String.fromCharCode(65 + i)}</span>
            <input
              value={option.label}
              maxLength={createChallengeBodySettingsThreeOptionsItemLabelMax}
              placeholder={`Answer ${String.fromCharCode(65 + i)}`}
              aria-label={`Answer ${String.fromCharCode(65 + i)}`}
              onChange={(event) => set(options.map((other, j) => (j === i ? { ...other, label: event.target.value } : other)))}
            />
            {options.length > createChallengeBodySettingsThreeOptionsMin && (
              <button type="button" className="icon-btn icon-btn--small" aria-label={`Remove answer ${String.fromCharCode(65 + i)}`} onClick={() => set(options.filter((_, j) => j !== i))}>
                <Icon name="x" size={14} />
              </button>
            )}
          </div>
        ))}
        {options.length < createChallengeBodySettingsThreeOptionsMax && (
          <button type="button" className="link" onClick={() => set([...options, { label: '' }])}>
            <Icon name="plus" size={13} /> Add answer
          </button>
        )}
      </div>
    </div>
  )
}
