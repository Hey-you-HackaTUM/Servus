import {
  createChallengeBodySettingsOneAmountMax,
  createChallengeBodySettingsOneAmountMin,
  createChallengeBodySettingsOneUnitMax,
} from '../../../api/generated/admin/admin.zod'
import type { CheckInSettings } from '../../../api/generated/model'

type Props = { settings: CheckInSettings; onChange: (settings: CheckInSettings) => void }

/** How much one tap counts, and what is counted: a coffee counts 1, a staircase its steps. */
export function AmountFields({ settings, onChange }: Props) {
  const { amount = 1 } = settings
  return (
    <div className="field">
      <span>
        What one tap counts <small>taps counted so far keep what they counted</small>
      </span>
      <div className="amount-fields">
        <input
          type="number"
          value={Number.isNaN(amount) ? '' : amount} // an emptied field has no number until one is typed
          required
          min={createChallengeBodySettingsOneAmountMin}
          max={createChallengeBodySettingsOneAmountMax}
          step={1}
          aria-label="How much one tap counts"
          onChange={(event) => onChange({ ...settings, amount: event.target.valueAsNumber })}
        />
        <input
          value={settings.unit ?? ''}
          maxLength={createChallengeBodySettingsOneUnitMax}
          placeholder="what is counted, e.g. steps"
          aria-label="What is counted, in the plural"
          onChange={(event) => onChange({ ...settings, unit: event.target.value })}
        />
      </div>
      <small className="field-hint">
        A coffee counts 1. For “took the stairs”, enter the steps of that staircase: with 24 and “steps”, every tap adds 24 steps to the total.
      </small>
    </div>
  )
}
