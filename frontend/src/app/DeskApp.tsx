import { HashRouter, Route, Routes } from 'react-router'
import { ChallengeWorkspace } from '../features/desk/components/ChallengeWorkspace'
import { DeskHome } from '../features/desk/components/DeskHome'
import { DeskPage } from '../features/desk/components/DeskPage'
import { NewChallenge } from '../features/desk/components/NewChallenge'

// The quest desk (admin.html). Its views live behind the #, so the desk works wherever the page is
// served from, without the server knowing its addresses:
//   #/                               the list, nothing open
//   #/new                            the form for a new challenge
//   #/challenges/<slug>/<section>    one challenge: overview, review, stickers or settings

export function DeskApp() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<DeskPage />}>
          <Route index element={<DeskHome />} />
          <Route path="new" element={<NewChallenge />} />
          <Route path="challenges/:slug/:section?" element={<ChallengeWorkspace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
