import { useEffect, useRef, useState } from 'react'

// The big screen is drawn on a stage of a fixed size, which is scaled to fit the room it is given.
const STAGE = { w: 1920, h: 1080 }

/**
 * The size of the stage and the factor that makes it fit into the element that `room` is attached to,
 * kept up to date when that element changes its size.
 */
export function useStageScale() {
  const room = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const element = room.current
    if (!element) return
    const watcher = new ResizeObserver(([entry]) => setScale(Math.min(entry.contentRect.width / STAGE.w, entry.contentRect.height / STAGE.h)))
    watcher.observe(element)
    return () => watcher.disconnect()
  }, [])

  return { ...STAGE, scale, room }
}
