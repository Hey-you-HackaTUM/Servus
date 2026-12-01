import type { CSSProperties } from 'react'
import { BRAND } from '../lib/brand'

type Props = {
  height: number // of the bubble in px; everything else follows from it
  tone: 'ink' | 'yellow' // the bubble's colour
}

/** The brand mark: the name in a speech bubble, in the display font. */
export function Brand({ height, tone }: Props) {
  return (
    <span className={`brand-mark brand-mark--${tone}`} style={{ '--mark': `${height}px` } as CSSProperties}>
      {BRAND}
    </span>
  )
}
