import { useEffect, useState } from 'react'

export type DeskMode = 'desk' | 'display'

/** The desk is either the working tool or the full-screen live display. Escape leaves the display. */
export function useDeskMode() {
  const [mode, setMode] = useState<DeskMode>('desk')

  useEffect(() => {
    if (mode !== 'display') return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMode('desk')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode])

  return { mode, showDisplay: () => setMode('display'), showDesk: () => setMode('desk') }
}
