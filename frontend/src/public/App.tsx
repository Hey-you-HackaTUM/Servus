import { lazy, Suspense } from 'react'

// Tiny router for the public pages. Plain paths, exactly what is printed on the QR codes:
//   /screen      the hackaTUM event screen
//   /<code>      a scanned sticker, e.g. /meme, /coffee, /compliment (older links: /s/<code>)
// Both are loaded on demand, so their styles don't leak into each other.
const Screen = lazy(() => import('./ScreenRoute'))
const Sticker = lazy(() => import('./StickerRoute'))

function App() {
  const { pathname, search } = window.location
  const path = pathname.replace(/\/+$/, '') || '/'

  let page
  // the backend forwards "/" to /screen; this covers the dev server
  if (path === '/' || path === '/screen') page = <Screen />
  else {
    const code = decodeURIComponent(path.startsWith('/s/') ? path.slice(3) : path.slice(1))
    page = <Sticker code={code} questId={new URLSearchParams(search).get('q')} />
  }
  return <Suspense fallback={null}>{page}</Suspense>
}

export default App
