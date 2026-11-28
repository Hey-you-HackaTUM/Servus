import { CitizenPage } from './components/citizen/CitizenPage'
import { DashboardPage } from './pages/DashboardPage'
import { ScreenPage } from './pages/ScreenPage'

// Tiny router for the mockup: /s/<sticker> is what people see after scanning a QR sticker,
// /screen is the hackaTUM event screen, everything else is the quest desk.
function App() {
  const { pathname, search } = window.location
  if (pathname.startsWith('/s/')) {
    const sticker = decodeURIComponent(pathname.slice(3)) || 'RATHAUS'
    const questId = new URLSearchParams(search).get('q')
    return <CitizenPage sticker={sticker} questId={questId} />
  }
  if (pathname.startsWith('/screen')) return <ScreenPage />
  return <DashboardPage />
}

export default App
