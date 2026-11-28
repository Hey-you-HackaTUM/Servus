import { lazy, Suspense } from 'react'

// Tiny router for the public pages. Plain paths, exactly what is printed on the QR codes:
//   /screen      the hackaTUM event screen
//   /<code>      a scanned sticker, e.g. /meme, /coffee, /compliment (older links: /s/<code>)
//   / , /wall    the wall with the three live challenges
//   /c/<name>    the live challenge pages behind the wall
// Each group is loaded on demand, so its styles don't leak into the others.
const Challenges = lazy(() => import('./Challenges'))
const Screen = lazy(() => import('./ScreenRoute'))
const Sticker = lazy(() => import('./StickerRoute'))

function App() {
  const { pathname, search } = window.location
  const path = pathname.replace(/\/+$/, '') || '/'

  let page
  if (path === '/' || path === '/wall' || path.startsWith('/c/')) page = <Challenges path={path} />
  else if (path === '/screen') page = <Screen />
  else {
    const code = decodeURIComponent(path.startsWith('/s/') ? path.slice(3) : path.slice(1))
    page = <Sticker code={code} questId={new URLSearchParams(search).get('q')} />
  }
  return <Suspense fallback={null}>{page}</Suspense>
}

export default App
