import { Link } from 'react-router'
import { Icon } from '../../../shared/ui/Icon'
import { useSignedInUser } from '../hooks/useSignedInUser'
import { ROLES } from '../lib/roles'
import { PasswordForm } from './PasswordForm'

/** One's own account: who the desk takes you for, and the form for a new password. */
export function AccountPage() {
  const user = useSignedInUser()
  return (
    <div className="work">
      <header className="work-head">
        <div>
          <Link className="back" to="/">
            <Icon name="back" size={16} /> All challenges
          </Link>
          <h1>
            Your <em>account</em>
          </h1>
        </div>
      </header>
      <div className="work-body work-body--form">
        <dl className="facts">
          <div>
            <dt>Name</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>E-mail address</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>
              {ROLES[user.role].label} <small>{ROLES[user.role].may}</small>
            </dd>
          </div>
        </dl>
        <p className="block-note">Name and role are set by an admin, under “People”.</p>
        <PasswordForm />
      </div>
    </div>
  )
}
