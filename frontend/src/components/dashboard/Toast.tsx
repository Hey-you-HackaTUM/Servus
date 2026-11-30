import type { ReactNode } from 'react'
import { Icon } from '../../lib/icons'

type Props = { tone: 'status' | 'alert'; children: ReactNode }

/** A short message over the map: a confirmation that goes away again (status) or a warning that stays (alert). */
export function Toast({ tone, children }: Props) {
  return (
    <div className="toast" role={tone}>
      <Icon name={tone === 'alert' ? 'alert' : 'check'} size={16} /> {children}
    </div>
  )
}
