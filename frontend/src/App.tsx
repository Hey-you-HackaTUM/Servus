import { StickerPage } from './components/citizen/StickerPage'
import { DashboardPage } from './pages/DashboardPage'
import { ScreenPage } from './pages/ScreenPage'

// Tiny router. Plain paths, exactly what is printed on the QR codes:
//   /            the quest desk (city staff)
//   /screen      the hackaTUM event screen
//   /<code>      a scanned sticker, e.g. /coffee or /k7q2m (older links: /s/<code>)
function App() {
  const { pathname, search } = window.location
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return <DashboardPage />
  if (path === '/screen') return <ScreenPage />
  const code = decodeURIComponent(path.startsWith('/s/') ? path.slice(3) : path.slice(1))
  return <StickerPage key={code} code={code} questId={new URLSearchParams(search).get('q')} />
}

export default App
