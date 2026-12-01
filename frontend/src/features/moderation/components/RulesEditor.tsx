import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getGetModerationQueryKey, useUpdateModerationRules } from '../../../api/generated/admin/admin'
import type { AiStatusResponse, ModerationRulesResponse } from '../../../api/generated/model'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import { MODES } from '../lib/modes'
import { RulesFields } from './RulesFields'

type Props = { slug: string; rules: ModerationRulesResponse; ai: AiStatusResponse }

/** The moderation rules of a challenge: shown in one line, opened to change them. */
export function RulesEditor({ slug, rules, ai }: Props) {
  const client = useQueryClient()
  const [draft, setDraft] = useState<ModerationRulesResponse | null>(null) // only set while editing
  const save = useUpdateModerationRules({
    mutation: {
      onSuccess: () => {
        setDraft(null)
        return client.invalidateQueries({ queryKey: getGetModerationQueryKey(slug) })
      },
    },
  })

  if (draft === null) {
    return (
      <div className={`mod-ai ${ai.enabled ? '' : 'is-off'}`}>
        {ai.enabled ? (
          <p>
            {MODES[rules.mode].label} <small>{MODES[rules.mode].means}</small>
          </p>
        ) : (
          <p>
            <Icon name="alert" size={14} /> The AI check is not set up. A person reviews every submission. <small>Once it is: “{MODES[rules.mode].label}”.</small>
          </p>
        )}
        {rules.mode !== 'MANUAL' && (rules.guidance || ai.enabled) && (
          <p className="mod-guidance">{rules.guidance || 'No description of the challenge yet: the AI only filters what is never welcome.'}</p>
        )}
        <div className="mod-ai-foot">
          <button type="button" className="link" onClick={() => setDraft(rules)}>
            Change the rules
          </button>
          {ai.enabled && <small className="mod-model">Model: {ai.model}</small>}
        </div>
      </div>
    )
  }
  return (
    <form
      className="mod-ai mod-ai--editing"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate({ slug, data: draft })
      }}
    >
      <RulesFields rules={draft} onChange={setDraft} />
      {save.isError && (
        <p className="form-error" role="alert">
          {save.error.detail || TRY_AGAIN}
        </p>
      )}
      <div className="review-actions">
        <button type="submit" className="btn btn-primary btn-small" disabled={save.isPending}>
          Save the rules
        </button>
        <button type="button" className="btn btn-quiet btn-small" onClick={() => setDraft(null)}>
          Cancel
        </button>
      </div>
    </form>
  )
}
