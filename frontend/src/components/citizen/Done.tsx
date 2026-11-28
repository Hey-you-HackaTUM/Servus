import type { ReactNode } from 'react'
import { Icon } from '../../lib/icons'

/** joyPoint: the city quests reward a Joy Point; the hackaTUM challenges don't. */
export function Done({ title, children, joyPoint }: { title: string; children?: ReactNode; joyPoint?: boolean }) {
  return (
    <div className="c-done">
      <span className="c-done-mark">
        <Icon name="check" size={26} strokeWidth={3} />
      </span>
      <h2>{title}</h2>
      {children}
      {joyPoint && <span className="c-points">+1 Joy Point for Munich</span>}
    </div>
  )
}
