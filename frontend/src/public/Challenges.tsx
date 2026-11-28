import { CoffeePage } from './CoffeePage'
import { ComplimentsPage } from './ComplimentsPage'
import { MemePage } from './MemePage'
import { WallPage } from './WallPage'
import './public.css'

const PAGES: Record<string, () => React.JSX.Element> = {
  '/c/meme': MemePage,
  '/c/coffee': CoffeePage,
  '/c/compliments': ComplimentsPage,
}

export default function Challenges({ path }: { path: string }) {
  const Page = PAGES[path] ?? WallPage
  return <Page />
}
