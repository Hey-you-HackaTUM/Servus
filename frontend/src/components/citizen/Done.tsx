import type { ReactNode } from 'react'
import { Icon } from '../../lib/icons'

export function Done({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="c-done">
      <span className="c-done-mark">
        <Icon name="check" size={26} strokeWidth={3} />
      </span>
      <h2>{title}</h2>
      {children}
      <span className="c-points">+1 Joy Point for Munich</span>
    </div>
  )
}
