import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getListUsersQueryKey, useDeleteUser, useListUsers, useUpdateUser } from '../../../api/generated/admin/admin'
import { BACKEND_UNREACHABLE } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import { useSignedInUser } from '../hooks/useSignedInUser'
import { renew } from '../lib/renewal'
import { userRefusal } from '../lib/userRefusal'
import { NewUserForm } from './NewUserForm'
import { UserRow } from './UserRow'

/** The team: who may sign in to the quest desk. Only admins see and change this. */
export function UsersPage() {
  const client = useQueryClient()
  const me = useSignedInUser()
  const admin = me.role === 'ADMIN'
  const { data: users, isError } = useListUsers({ query: { enabled: admin } })
  const update = useUpdateUser({
    mutation: {
      onSuccess: (changed) => {
        // What changed about oneself only shows with a new access token: the name it carries, or that it is
        // no longer renewed (after a new password, or without access).
        if (changed.id === me.id) void renew()
        return client.invalidateQueries({ queryKey: getListUsersQueryKey() })
      },
    },
  })
  // the list is fetched again after a refusal too: "User not found" means someone else deleted them meanwhile
  const remove = useDeleteUser({ mutation: { onSettled: () => client.invalidateQueries({ queryKey: getListUsersQueryKey() }) } })
  const refused = update.error ?? remove.error
  const activeAdmins = users?.filter((user) => user.role === 'ADMIN' && user.active).length

  return (
    <div className="work">
      <header className="work-head">
        <div>
          <Link className="back" to="/">
            <Icon name="back" size={16} /> Back to the map
          </Link>
          <h1>
            The <em>team</em>
          </h1>
        </div>
      </header>
      {admin ? (
        <div className="work-body">
          {isError && <p className="form-error">{BACKEND_UNREACHABLE}</p>}
          {refused && (
            <p className="form-error" role="alert">
              {userRefusal(refused)}
            </p>
          )}
          <ul className="people">
            {users?.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                isMe={user.id === me.id}
                onlyAdmin={user.role === 'ADMIN' && user.active && activeAdmins === 1}
                onChange={(data) => update.mutate({ id: user.id, data })}
                onDelete={() => remove.mutate({ id: user.id })}
              />
            ))}
          </ul>
          <NewUserForm />
        </div>
      ) : (
        <p className="work-note">Only admins manage who may sign in. Ask one of them if someone needs access or a new password.</p>
      )}
    </div>
  )
}
