import type { ReactNode } from 'react'
import { Icon } from '../../lib/icons'

type Props = {
  place?: string // where the sticker hangs; left out while that is not known
  children?: ReactNode
}

/** The phone page behind every sticker: the Servus mark on top, the place next to it, the content below. */
export function CitizenShell({ place, children }: Props) {
  return (
    <div className="citizen">
      <main className="c-phone">
        <header className="c-top">
          <span className="c-say">Servus!</span>
          {place !== undefined && (
            <span className="c-place">
              <Icon name="pin" size={13} /> {place}
            </span>
          )}
        </header>
        {children}
      </main>
    </div>
  )
}
