import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../../shared/ui/Icon'
import { useSignedInUser } from '../hooks/useSignedInUser'
import { endSignIn } from '../lib/endSignIn'
import { initials } from '../lib/initials'
import { ROLES } from '../lib/roles'

const MENU = 'account-menu'

/**
 * The last entry of the desk's navigation: who is signed in. It opens a small menu with the way to one's
 * account settings and the way out. The menu is a popover of the browser's own, so a click elsewhere or
 * Escape closes it.
 */
export function WhoIsSignedIn() {
  const user = useSignedInUser()
  const menu = useRef<HTMLDivElement>(null)
  const signOut = useMutation({
    mutationFn: endSignIn,
    // the server still holds this sign-in, so the desk does not pretend it is over
    onError: () => window.alert('Signing out did not work: the server did not answer. You are still signed in.'),
  })

  return (
    <>
      <button type="button" className="nav-entry who" popoverTarget={MENU} aria-label={`${user.name}, ${ROLES[user.role].label}: account settings and sign out`}>
        <span className="who-mark" aria-hidden="true">
          {initials(user.name)}
        </span>
        <span className="quest-text">
          <strong>{user.name}</strong>
          <span>{ROLES[user.role].label}</span>
        </span>
        <Icon name="up" size={16} />
      </button>
      <div ref={menu} id={MENU} popover="auto" className="who-menu">
        <Link to="/account" onClick={() => menu.current?.hidePopover()}>
          Account settings
        </Link>
        <button type="button" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
          Sign out
        </button>
      </div>
    </>
  )
}
