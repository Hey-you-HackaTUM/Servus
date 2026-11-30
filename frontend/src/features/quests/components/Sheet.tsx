import type { ReactNode } from 'react'
import { Icon } from '../../../shared/ui/Icon'

/** A panel that slides over the map, with a title and a button to close it. */
export function Sheet({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <aside className="sheet" aria-label={typeof title === 'string' ? title : 'Panel'}>
      <header className="sheet-head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close panel">
          <Icon name="x" size={18} />
        </button>
      </header>
      <div className="sheet-body">{children}</div>
    </aside>
  )
}
