import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { getListUsersQueryKey, useCreateUser } from '../../../api/generated/admin/admin'
import { createUserBodyEmailMax, createUserBodyNameMax, createUserBodyPasswordMax, createUserBodyPasswordMin } from '../../../api/generated/admin/admin.zod'
import type { CreateUserRequest, UserResponseRole } from '../../../api/generated/model'
import { Icon } from '../../../shared/ui/Icon'
import { ROLES } from '../lib/roles'
import { userRefusal } from '../lib/userRefusal'

const NOBODY: CreateUserRequest = { name: '', email: '', role: 'ORGANIZER', password: '' }

/** Add someone who may sign in, with a first password to tell them. */
export function NewUserForm() {
  const client = useQueryClient()
  const [person, setPerson] = useState(NOBODY)
  const create = useCreateUser({
    mutation: {
      onSuccess: () => {
        setPerson(NOBODY)
        return client.invalidateQueries({ queryKey: getListUsersQueryKey() })
      },
    },
  })

  const add = (event: FormEvent) => {
    event.preventDefault()
    create.mutate({ data: { ...person, name: person.name.trim(), email: person.email.trim() } })
  }

  return (
    <form className="person-new" onSubmit={add}>
      <h3>Add someone</h3>
      <div className="person-new-fields">
        <label className="field">
          <span>Name</span>
          <input value={person.name} required maxLength={createUserBodyNameMax} placeholder="As it shows in the review history" onChange={(event) => setPerson({ ...person, name: event.target.value })} />
        </label>
        <label className="field">
          <span>E-mail address</span>
          <input type="email" value={person.email} required maxLength={createUserBodyEmailMax} autoComplete="off" onChange={(event) => setPerson({ ...person, email: event.target.value })} />
        </label>
        <label className="field">
          <span>Role</span>
          <select value={person.role} onChange={(event) => setPerson({ ...person, role: event.target.value as UserResponseRole })}>
            {(Object.keys(ROLES) as UserResponseRole[]).map((role) => (
              <option key={role} value={role}>
                {ROLES[role].label}: {ROLES[role].may.toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>
            First password <small>at least {createUserBodyPasswordMin} characters</small>
          </span>
          <input
            value={person.password}
            required
            minLength={createUserBodyPasswordMin}
            maxLength={createUserBodyPasswordMax}
            autoComplete="off"
            onChange={(event) => setPerson({ ...person, password: event.target.value })}
          />
        </label>
      </div>
      <p className="block-note">Tell them the first password yourself; they can change it after signing in. Nothing is sent by e-mail.</p>
      {create.isError && (
        <p className="form-error" role="alert">
          {userRefusal(create.error)}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={create.isPending}>
        <Icon name="plus" size={16} /> Add
      </button>
    </form>
  )
}
