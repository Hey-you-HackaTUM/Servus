import { createChallengeBodyInstructionMax, createChallengeBodyTitleMax, createChallengeBodyTitleMin } from '../../../api/generated/admin/admin.zod'
import { DESIGN_FILES, designsOf } from '../../challenges/lib/designFiles'
import type { ChallengeDraft } from '../lib/challengeDraft'
import { DESK_TYPES } from '../lib/deskTypes'

type Props = {
  type: string
  draft: ChallengeDraft
  onChange: (draft: ChallengeDraft) => void
}

/** The fields every challenge has, followed by the settings only its type has. */
export function ChallengeFields({ type, draft, onChange }: Props) {
  const Settings = DESK_TYPES[type]?.Settings
  const known = designsOf(Object.keys(DESIGN_FILES), type)
  // a design these pages do not know (yet) stays selectable: the challenge keeps its name
  const designs = known.includes(draft.design) ? known : [...known, draft.design]

  return (
    <>
      <label className="field">
        <span>Title</span>
        <input
          value={draft.title}
          required
          minLength={createChallengeBodyTitleMin}
          maxLength={createChallengeBodyTitleMax}
          placeholder="e.g. Coffee counter"
          onChange={(event) => onChange({ ...draft, title: event.target.value })}
        />
      </label>

      <label className="field">
        <span>
          What people read after scanning{' '}
          <small>
            {draft.instruction.length}/{createChallengeBodyInstructionMax}
          </small>
        </span>
        <textarea
          value={draft.instruction}
          maxLength={createChallengeBodyInstructionMax}
          rows={3}
          placeholder="One or two friendly sentences. What exactly should people do?"
          onChange={(event) => onChange({ ...draft, instruction: event.target.value })}
        />
      </label>

      <label className="field">
        <span>
          Design <small>how its page and its screen look</small>
        </span>
        <select value={draft.design} onChange={(event) => onChange({ ...draft, design: event.target.value })}>
          {designs.map((design) => (
            <option key={design} value={design}>
              {design}
              {known.includes(design) ? '' : ' (not known here: shown in the default design)'}
            </option>
          ))}
        </select>
      </label>

      {Settings && <Settings settings={draft.settings} onChange={(settings) => onChange({ ...draft, settings })} />}
    </>
  )
}
