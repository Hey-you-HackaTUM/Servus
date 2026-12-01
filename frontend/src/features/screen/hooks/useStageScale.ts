import { useEffect, useState } from 'react'

// The big screen is drawn on a stage of a fixed size, which is scaled to fit the window.
const STAGE = { w: 1920, h: 1080 }

const fit = () => Math.min(window.innerWidth / STAGE.w, window.innerHeight / STAGE.h)

/** The size of the stage and the factor that makes it fit the window, kept up to date on resize. */
export function useStageScale() {
  const [scale, setScale] = useState(fit)
  useEffect(() => {
    const onResize = () => setScale(fit())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return { ...STAGE, scale }
}
