import type { ReactNode } from 'react'
import { Brand } from './Brand'
import { Icon } from './Icon'

type Props = {
  place?: string // where the scanned sticker hangs; left out when nobody said
  children?: ReactNode
}

/** The phone page: the brand mark on top, the place next to it, the content below. */
export function CitizenShell({ place, children }: Props) {
  return (
    <div className="citizen">
      <main className="c-phone">
        <header className="c-top">
          <Brand height={46} tone="ink" />
          {place && (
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
