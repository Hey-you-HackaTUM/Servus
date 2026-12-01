import type { CSSProperties } from 'react'
import type { Bubble } from '../lib/wallLayout'

type Props = {
  bubble: Bubble
  text?: string // the compliment in it; the bubble is drawn empty until one takes its place
  fresh: boolean // it has just arrived
}

/** One bubble of the wall. */
export function SpeechBubble({ bubble: b, text = '', fresh }: Props) {
  // fit the text into the bubble: shorter compliments get bigger letters
  const longestWord = Math.max(1, ...text.split(' ').map((word) => word.length))
  const fontSize = Math.min(
    34,
    b.text.h / 3.6,
    b.text.w / (longestWord * 0.62),
    Math.sqrt((b.text.w * b.text.h) / Math.max(text.length, 14)),
  )
  const style = { left: b.x, top: b.y, width: b.w, height: b.h, '--tilt': `${b.tilt}deg` } as CSSProperties

  return (
    <div className={`cw-bubble cw--${b.color} ${fresh ? 'is-fresh' : ''}`} style={style}>
      <svg viewBox={`0 0 ${b.w} ${b.h}`} className="cw-shape" aria-hidden="true">
        <path d={b.path} />
      </svg>
      {text && (
        <p className="cw-text" style={{ fontSize, left: b.text.x, top: b.text.y, width: b.text.w, height: b.text.h }}>
          {text}
        </p>
      )}
      {fresh && (
        <span className="cw-new" style={{ left: b.text.x + b.text.w - 40, top: Math.max(b.text.y - 20, 0) }}>
          new
        </span>
      )}
    </div>
  )
}
