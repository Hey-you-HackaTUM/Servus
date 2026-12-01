import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router'
import { ChallengeWorkspace } from '../features/desk/components/ChallengeWorkspace'
import { DeskPage } from '../features/desk/components/DeskPage'
import { NewChallenge } from '../features/desk/components/NewChallenge'
import { AccountPage } from '../features/identity/components/AccountPage'
import { SignInGate } from '../features/identity/components/SignInGate'
import { UsersPage } from '../features/identity/components/UsersPage'

// The quest desk (admin.html), for people who signed in. Its views live behind the #, so the desk works
// wherever the page is served from (the site answers /desk with it), without the server knowing its addresses:
//   #/                               the map of the stickers; #/?sticker=<code> with one of them picked
//   #/new                            the form for a new challenge
//   #/challenges/<slug>/<section>    one challenge: overview, review, stickers or settings
//   #/account                        one's own account settings
//   #/team                           who may sign in (admins only)

// The map brings Leaflet and MapLibre GL, by far the largest part of the desk. It is loaded when the map is shown,
// so the sign-in page and the other views do not wait for it.
const MapHome = lazy(() => import('../features/map/components/MapHome').then((found) => ({ default: found.MapHome })))

export function DeskApp() {
  return (
    <SignInGate>
      <HashRouter>
        <Routes>
          <Route element={<DeskPage />}>
            <Route
              index
              element={
                <Suspense fallback={<p className="work-note">Loading the map…</p>}>
                  <MapHome />
                </Suspense>
              }
            />
            <Route path="new" element={<NewChallenge />} />
            <Route path="challenges/:slug/:section?" element={<ChallengeWorkspace />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="team" element={<UsersPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </SignInGate>
  )
}
