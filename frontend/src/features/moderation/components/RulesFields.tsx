import type { ModerationRulesRequest, ModerationRulesRequestMode } from '../../../api/generated/model'
import { updateModerationRulesBodyGuidanceMax } from '../../../api/generated/admin/admin.zod'
import { MODES } from '../lib/modes'

type Props = { rules: ModerationRulesRequest; onChange: (rules: ModerationRulesRequest) => void }

/** The moderation rules of a challenge as form fields: who decides, and what the AI should judge by. */
export function RulesFields({ rules, onChange }: Props) {
  return (
    <>
      <div className="field">
        <span>Who decides about a submission?</span>
        <div className="segmented segmented--full" role="radiogroup" aria-label="Who decides about a submission?">
          {(Object.keys(MODES) as ModerationRulesRequestMode[]).map((mode) => (
            <button key={mode} type="button" role="radio" aria-checked={rules.mode === mode} className={rules.mode === mode ? 'is-active' : ''} onClick={() => onChange({ ...rules, mode })}>
              {MODES[mode].label}
            </button>
          ))}
        </div>
        <small className="field-hint">{MODES[rules.mode].means}</small>
      </div>
      <label className="field">
        <span>
          What is the challenge about, and what must be filtered?{' '}
          <small>
            {rules.guidance.length}/{updateModerationRulesBodyGuidanceMax}
          </small>
        </span>
        <textarea
          value={rules.guidance}
          maxLength={updateModerationRulesBodyGuidanceMax}
          rows={4}
          disabled={rules.mode === 'MANUAL'}
          placeholder="In your own words: what is welcome here, and what should not appear. The AI judges every submission by this text."
          onChange={(event) => onChange({ ...rules, guidance: event.target.value })}
        />
      </label>
    </>
  )
}
