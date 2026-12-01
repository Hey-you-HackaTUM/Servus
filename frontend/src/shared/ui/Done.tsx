import type { ReactNode } from 'react'
import { Icon } from './Icon'

/** The friendly end of a challenge: a tick, a headline, and what comes next. */
export function Done({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="c-done">
      <span className="c-done-mark">
        <Icon name="check" size={26} strokeWidth={3} />
      </span>
      <h2>{title}</h2>
      {children}
    </div>
  )
}
