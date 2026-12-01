import { useState } from 'react'
import type { FormEvent } from 'react'
import { updateUserBodyNameMax, updateUserBodyPasswordMax, updateUserBodyPasswordMin } from '../../../api/generated/admin/admin.zod'
import type { UpdateUserRequest, UserResponse, UserResponseRole } from '../../../api/generated/model'
import { ROLES } from '../lib/roles'

type Props = {
  user: UserResponse
  isMe: boolean
  onlyAdmin: boolean // the last active admin: the server would refuse to take the role or the access away
  onChange: (changes: UpdateUserRequest) => void
  onDelete: () => void
}

/** One person who may sign in: their name and role, whether they have access, and a new password if they forgot theirs. */
export function UserRow({ user, isMe, onlyAdmin, onChange, onDelete }: Props) {
  const [name, setName] = useState<string | null>(null) // only set while typing
  const [password, setPassword] = useState<string | null>(null) // only set while a new password is being typed

  const setNewPassword = (event: FormEvent) => {
    event.preventDefault()
    if (password === null) return
    onChange({ password })
    setPassword(null)
  }

  return (
    <li className={user.active ? '' : 'is-off'}>
      <div className="person">
        <input
          className="person-name"
          value={name ?? user.name}
          maxLength={updateUserBodyNameMax}
          aria-label={`Name of ${user.email}`}
          onChange={(event) => setName(event.target.value)}
          onBlur={() => {
            if (name !== null && name.trim() !== '' && name.trim() !== user.name) onChange({ name: name.trim() })
            setName(null)
          }}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        />
        <small>
          {user.email}
          {isMe && ' · you'}
          {!user.active && ' · no access: cannot sign in'}
        </small>
      </div>

      <label className="person-role">
        <span>Role</span>
        <select value={user.role} disabled={onlyAdmin} title={ROLES[user.role].may} onChange={(event) => onChange({ role: event.target.value as UserResponseRole })}>
          {(Object.keys(ROLES) as UserResponseRole[]).map((role) => (
            <option key={role} value={role}>
              {ROLES[role].label}
            </option>
          ))}
        </select>
      </label>

      <label className="switch switch--small">
        <input
          type="checkbox"
          checked={user.active}
          disabled={onlyAdmin}
          onChange={(event) => {
            // taking access away signs the person out everywhere, at once
            if (event.target.checked || window.confirm(isMe ? 'Take your own access away? You will be signed out and cannot sign in again.' : `Take ${user.name}’s access away? They are signed out everywhere.`)) {
              onChange({ active: event.target.checked })
            }
          }}
        />
        <span className="switch-track" />
        <span>{user.active ? 'Has access' : 'No access'}</span>
      </label>

      {password === null ? (
        <span className="person-actions">
          <button type="button" className="btn btn-quiet btn-small" onClick={() => setPassword('')}>
            New password…
          </button>
          {/* nobody deletes their own account: the server refuses it, so the desk does not offer it */}
          {!isMe && (
            <button
              type="button"
              className="btn btn-quiet btn-small"
              onClick={() => {
                const asked = `Delete ${user.name}’s account for good?\n\nThey can no longer sign in. What they decided stays in the review histories under their name.\n\nTo keep the account and only stop them from signing in, take their access away instead.`
                if (window.confirm(asked)) onDelete()
              }}
            >
              Delete…
            </button>
          )}
        </span>
      ) : (
        <form className="person-password" onSubmit={setNewPassword}>
          <input
            value={password}
            required
            autoFocus
            autoComplete="off"
            minLength={updateUserBodyPasswordMin}
            maxLength={updateUserBodyPasswordMax}
            placeholder={`New password, ${updateUserBodyPasswordMin} characters or more`}
            aria-label={`New password for ${user.name}`}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-small">
            Set
          </button>
          <button type="button" className="btn btn-quiet btn-small" onClick={() => setPassword(null)}>
            Cancel
          </button>
          <small>{isMe ? 'You will be signed out everywhere and sign in again with it.' : `${user.name} will be signed out everywhere. Tell them the new password; they can change it after signing in.`}</small>
        </form>
      )}

      {onlyAdmin && <small className="person-note">The only admin. Someone has to be able to manage who may sign in: make another person an admin before you change this role or take this access away.</small>}
    </li>
  )
}
