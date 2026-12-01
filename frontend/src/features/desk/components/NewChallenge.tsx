import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { createChallenge, updateModerationRules } from '../../../api/generated/admin/admin'
import { createChallengeBodySlugMax, createChallengeBodySlugMin, createChallengeBodySlugRegExp } from '../../../api/generated/admin/admin.zod'
import type { ModerationRulesRequest } from '../../../api/generated/model'
import { ApiError } from '../../../api/http'
import { CHALLENGE_TYPES } from '../../challenges/lib/challengeTypes'
import { DEFAULT_DESIGN } from '../../challenges/lib/designFiles'
import { pagePath } from '../../challenges/lib/paths'
import { RulesFields } from '../../moderation/components/RulesFields'
import { matchesWhole } from '../../../shared/lib/matchesWhole'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import type { ChallengeDraft } from '../lib/challengeDraft'
import { DESK_TYPES } from '../lib/deskTypes'
import { slugFromTitle } from '../lib/slugFromTitle'
import { ChallengeFields } from './ChallengeFields'
import { TypePicker } from './TypePicker'

const FIRST_TYPE = Object.keys(CHALLENGE_TYPES)[0]

/** Create a challenge: its type, its address, its texts and design, the type's settings and, where people submit something, the moderation rules. */
export function NewChallenge() {
  const client = useQueryClient()
  const navigate = useNavigate()
  const [type, setType] = useState(FIRST_TYPE)
  const [draft, setDraft] = useState<ChallengeDraft>({ title: '', instruction: '', design: DEFAULT_DESIGN, settings: DESK_TYPES[FIRST_TYPE].newSettings })
  const [slug, setSlug] = useState<string | null>(null) // null: follows the title
  const [rules, setRules] = useState<ModerationRulesRequest>({ mode: 'AUTO', guidance: '' })
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  const desk = DESK_TYPES[type]
  const reviewed = desk.deleteSubmission !== undefined
  const address = slug ?? slugFromTitle(draft.title)

  const pickType = (picked: string) => {
    setType(picked)
    // settings and designs belong to a type
    setDraft({ ...draft, design: DEFAULT_DESIGN, settings: DESK_TYPES[picked].newSettings })
  }

  const create = async (event: FormEvent) => {
    event.preventDefault()
    const problem = matchesWhole(createChallengeBodySlugRegExp, address)
      ? (desk.problem?.(draft.settings) ?? null)
      : 'The address is made of lower-case letters and digits, in words joined by single hyphens.'
    if (problem) return setFailure(problem)
    setSaving(true)
    setFailure(null)
    try {
      await createChallenge({ ...draft, slug: address })
      // The rules are stored in a request of their own. If it fails, the challenge is there with the default
      // rules, so the team is told and led to the place where the rules are set.
      const rulesStored = !reviewed || (await updateModerationRules(address, rules).then(() => true, () => false))
      await client.invalidateQueries()
      if (!rulesStored) window.alert('The challenge is created, but its moderation rules could not be saved. Please set them here under “Change the rules”.')
      navigate(`/challenges/${address}/${rulesStored ? 'overview' : 'review'}`)
    } catch (error) {
      setFailure(error instanceof ApiError && error.detail ? error.detail : TRY_AGAIN)
      setSaving(false)
    }
  }

  return (
    <form className="work" onSubmit={create}>
      <header className="work-head">
        <div>
          <Link className="back" to="/">
            <Icon name="back" size={16} /> All challenges
          </Link>
          <h1>
            New <em>challenge</em>
          </h1>
        </div>
      </header>

      <div className="work-body work-body--form">
        <TypePicker value={type} onPick={pickType} />
        <ChallengeFields type={type} draft={draft} onChange={setDraft} />

        <label className="field">
          <span>
            Address <small>cannot be changed later: it may get printed</small>
          </span>
          <div className="address-field">
            <span>{pagePath('')}</span>
            <input
              value={address}
              required
              minLength={createChallengeBodySlugMin}
              maxLength={createChallengeBodySlugMax}
              placeholder="coffee-counter"
              onChange={(event) => setSlug(event.target.value)}
            />
          </div>
        </label>

        {reviewed && (
          <fieldset className="rules-box">
            <legend>Review of what people submit</legend>
            <RulesFields rules={rules} onChange={setRules} />
          </fieldset>
        )}
      </div>

      <footer className="work-foot">
        {failure && (
          <p className="form-error" role="alert">
            {failure}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Creating…' : 'Create the challenge'}
        </button>
      </footer>
    </form>
  )
}
