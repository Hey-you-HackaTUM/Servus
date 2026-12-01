import type { ReactNode } from 'react'
import { useStageScale } from '../hooks/useStageScale'
import '../../../styles/screen.css'

type Props = {
  look: 'white' | 'yellow' | 'band' // the background: plain white, all yellow, or white with a slanted yellow band
  children: ReactNode
}

/** The big screen: a stage of 1920×1080 that is scaled as a whole to fit any display. */
export function Stage({ look, children }: Props) {
  const stage = useStageScale()
  return (
    <div ref={stage.room} className={`screen screen--${look}`}>
      <div className="stage" style={{ width: stage.w, height: stage.h, transform: `translate(-50%, -50%) scale(${stage.scale})` }}>
        {children}
      </div>
    </div>
  )
}
