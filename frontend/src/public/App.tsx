import { ComplimentsPage } from './ComplimentsPage'
import { CoffeePage } from './CoffeePage'
import { MemePage } from './MemePage'
import { WallPage } from './WallPage'

// Every challenge has its own address, so a QR code can point straight at it.
// Links are plain page loads; no router needed.
const PAGES: Record<string, () => React.JSX.Element> = {
  '/c/meme': MemePage,
  '/c/coffee': CoffeePage,
  '/c/compliments': ComplimentsPage,
}

function App() {
  const Page = PAGES[window.location.pathname.replace(/\/$/, '')] ?? WallPage
  return <Page />
}

export default App
