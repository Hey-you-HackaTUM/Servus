import { Link } from 'react-router'
import { Icon } from '../../../shared/ui/Icon'
import { useSignedInUser } from '../hooks/useSignedInUser'
import { ROLES } from '../lib/roles'
import { OwnAccountForm } from './OwnAccountForm'
import { PasswordForm } from './PasswordForm'

/** Account settings: one's own name, e-mail address and password in one place. */
export function AccountPage() {
  const user = useSignedInUser()
  return (
    <div className="work">
      <header className="work-head">
        <div>
          <Link className="back" to="/">
            <Icon name="back" size={16} /> Back to the desk
          </Link>
          <h1>
            Account <em>settings</em>
          </h1>
        </div>
      </header>
      <div className="work-body work-body--form">
        <section className="settings-part" aria-label="You">
          <h2>You</h2>
          <OwnAccountForm />
          <p className="block-note">
            Your role is <strong>{ROLES[user.role].label}</strong>: {ROLES[user.role].may.toLowerCase()}. An admin can change it.
          </p>
        </section>
        <section className="settings-part" aria-label="Password">
          <h2>Password</h2>
          <PasswordForm />
        </section>
      </div>
    </div>
  )
}
