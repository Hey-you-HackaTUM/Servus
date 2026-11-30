import type { CSSProperties } from 'react'
import type { WallItem } from '../../screen/hooks/useEventLive'
import type { Bubble } from '../lib/wallLayout'

/** One bubble of the wall. It is drawn empty and shows a compliment once one has taken its place. */
export function SpeechBubble({ bubble: b, item }: { bubble: Bubble; item?: WallItem }) {
  // fit the text into the bubble: shorter compliments get bigger letters
  const text = item?.text ?? ''
  const longestWord = Math.max(1, ...text.split(' ').map((word) => word.length))
  const fontSize = Math.min(
    34,
    b.text.h / 3.6,
    b.text.w / (longestWord * 0.62),
    Math.sqrt((b.text.w * b.text.h) / Math.max(text.length, 14)),
  )
  const style = { left: b.x, top: b.y, width: b.w, height: b.h, '--tilt': `${b.tilt}deg` } as CSSProperties

  return (
    <div className={`cw-bubble cw--${b.color} ${item?.fresh ? 'is-fresh' : ''}`} style={style}>
      <svg viewBox={`0 0 ${b.w} ${b.h}`} className="cw-shape" aria-hidden="true">
        <path d={b.path} />
      </svg>
      {item && (
        <p className="cw-text" style={{ fontSize, left: b.text.x, top: b.text.y, width: b.text.w, height: b.text.h }}>
          {item.text}
        </p>
      )}
      {item?.fresh && (
        <span className="cw-new" style={{ left: b.text.x + b.text.w - 40, top: Math.max(b.text.y - 20, 0) }}>
          new
        </span>
      )}
    </div>
  )
}
