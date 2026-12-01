import { useState } from 'react'
import type { FormEvent } from 'react'
import { useUpdateOwnAccount } from '../../../api/generated/identity/identity'
import { updateOwnAccountBodyEmailMax, updateOwnAccountBodyNameMax } from '../../../api/generated/identity/identity.zod'
import type { UpdateOwnAccountRequest } from '../../../api/generated/model'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { useSignedInUser } from '../hooks/useSignedInUser'
import { renew } from '../lib/renewal'

/** One's own name and e-mail address: how one appears in the desk, and what one signs in with. */
export function OwnAccountForm() {
  const user = useSignedInUser()
  const [draft, setDraft] = useState<Required<UpdateOwnAccountRequest> | null>(null) // null: nothing changed
  const save = useUpdateOwnAccount({
    mutation: {
      onSuccess: async () => {
        // the access token carries the name (the review history shows it), so a new one is fetched right away
        await renew()
        setDraft(null)
      },
    },
  })
  const shown = draft ?? { name: user.name, email: user.email }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (draft !== null) save.mutate({ data: { name: draft.name.trim(), email: draft.email.trim() } })
  }

  return (
    <form className="settings-form" onSubmit={submit}>
      <label className="field">
        <span>
          Name <small>as it shows in the desk and in a review’s history</small>
        </span>
        <input value={shown.name} required maxLength={updateOwnAccountBodyNameMax} autoComplete="name" onChange={(event) => setDraft({ ...shown, name: event.target.value })} />
      </label>
      <label className="field">
        <span>
          E-mail address <small>what you sign in with</small>
        </span>
        <input
          type="email"
          value={shown.email}
          required
          maxLength={updateOwnAccountBodyEmailMax}
          autoComplete="username"
          onChange={(event) => setDraft({ ...shown, email: event.target.value })}
        />
      </label>
      {save.isError && (
        <p className="form-error" role="alert">
          {/* e.g. "Someone with this e-mail address exists already" */}
          {save.error.detail || TRY_AGAIN}
        </p>
      )}
      <div className="settings-foot">
        <span className="unsaved">{draft === null ? (save.isSuccess ? 'Saved' : '') : 'Unsaved changes'}</span>
        {draft !== null && (
          <button type="button" className="btn btn-quiet" onClick={() => setDraft(null)}>
            Discard
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={draft === null || save.isPending}>
          Save
        </button>
      </div>
    </form>
  )
}
