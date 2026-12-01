import { HashRouter, Route, Routes } from 'react-router'
import { ChallengeWorkspace } from '../features/desk/components/ChallengeWorkspace'
import { DeskHome } from '../features/desk/components/DeskHome'
import { DeskPage } from '../features/desk/components/DeskPage'
import { NewChallenge } from '../features/desk/components/NewChallenge'
import { AccountPage } from '../features/identity/components/AccountPage'
import { SignInGate } from '../features/identity/components/SignInGate'
import { UsersPage } from '../features/identity/components/UsersPage'

// The quest desk (admin.html), for people who signed in. Its views live behind the #, so the desk works
// wherever the page is served from (the site answers /desk with it), without the server knowing its addresses:
//   #/                               the list, nothing open
//   #/new                            the form for a new challenge
//   #/challenges/<slug>/<section>    one challenge: overview, review, stickers or settings
//   #/account                        one's own account and password
//   #/people                         who may sign in (admins only)

export function DeskApp() {
  return (
    <SignInGate>
      <HashRouter>
        <Routes>
          <Route element={<DeskPage />}>
            <Route index element={<DeskHome />} />
            <Route path="new" element={<NewChallenge />} />
            <Route path="challenges/:slug/:section?" element={<ChallengeWorkspace />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="people" element={<UsersPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </SignInGate>
  )
}
