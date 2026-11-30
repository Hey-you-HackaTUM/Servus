import { useEffect, useState } from 'react'
import { CHALLENGE_LIST } from '../../challenges/lib/challenges'

const ROTATE_MS = 20_000

/**
 * Which scene the big screen shows. The scenes rotate; ?scene=<scene> pins one.
 * Keys: ← → or 1 2 3 switch, space pauses, f goes full screen.
 */
export function useSceneRotation() {
  const [pinned] = useState(() => CHALLENGE_LIST.findIndex((s) => s.scene === new URLSearchParams(window.location.search).get('scene')))
  const [index, setIndex] = useState(Math.max(pinned, 0))
  const [paused, setPaused] = useState(pinned >= 0)

  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setIndex((i) => (i + 1) % CHALLENGE_LIST.length), ROTATE_MS)
    return () => clearTimeout(t)
  }, [index, paused])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % CHALLENGE_LIST.length)
      else if (e.key === 'ArrowLeft') setIndex((i) => (i + CHALLENGE_LIST.length - 1) % CHALLENGE_LIST.length)
      else if (['1', '2', '3'].includes(e.key)) setIndex(Number(e.key) - 1)
      else if (e.key === ' ') setPaused((p) => !p)
      else if (e.key === 'f') document.documentElement.requestFullscreen?.().catch(() => undefined)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return { index, paused, show: setIndex, rotateMs: ROTATE_MS }
}
