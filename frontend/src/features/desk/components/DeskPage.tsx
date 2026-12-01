import { Outlet } from 'react-router'
import { ChallengeList } from './ChallengeList'
import { TopBar } from './TopBar'
import '../../../styles/desk.css'

/** The quest desk: the list of challenges on the left, the open challenge (or the form for a new one) on the right. */
export function DeskPage() {
  return (
    <div className="desk">
      <TopBar />
      <aside className="panel">
        <ChallengeList />
      </aside>
      <main className="workzone">
        <Outlet />
      </main>
    </div>
  )
}
