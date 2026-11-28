import type { ReactNode } from 'react'
import { Icon } from '../../lib/icons'
import type { OpenData } from '../../lib/useOpenData'

export type Mode = 'desk' | 'display'

type TopBarProps = {
  reviewCount: number
  reviewOpen: boolean
  onReview: () => void
  memesOpen: boolean
  onMemes: () => void
  onDisplay: () => void
}

export function TopBar({ reviewCount, reviewOpen, onReview, memesOpen, onMemes, onDisplay }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="say say--logo">Servus!</span>
        <span className="brand-title">
          <strong>Quest desk</strong>
          <span>City of Munich</span>
        </span>
      </div>
      <nav className="topbar-actions" aria-label="Desk">
        <button type="button" className={`pill ${reviewOpen ? 'is-active' : ''}`} onClick={onReview}>
          <Icon name="inbox" size={16} /> Review
          {reviewCount > 0 && <span className="pill-count pill-count--news">{reviewCount}</span>}
        </button>
        <button type="button" className={`pill ${memesOpen ? 'is-active' : ''}`} onClick={onMemes}>
          <Icon name="meme" size={16} /> Memes
        </button>
        <button type="button" className="pill" onClick={onDisplay} title="Full-screen view for the city hall screen">
          <Icon name="display" size={16} /> Live display
        </button>
      </nav>
    </header>
  )
}

type DeskControlsProps = {
  zones: boolean
  onZones: () => void
  layers: { ratschbankerl: boolean; fountains: boolean }
  onToggleLayer: (layer: 'ratschbankerl' | 'fountains') => void
  openData: OpenData
  picking: boolean
}

/** A few quiet controls on the map: open data as places to use, and the district zones. */
export function DeskControls({ zones, onZones, layers, onToggleLayer, openData, picking }: DeskControlsProps) {
  return (
    <>
      <div className="float float--top-left">
        {!zones && (
          <>
            <span className="float-caption">Places from open data</span>
            <LayerToggle on={layers.ratschbankerl || picking} onClick={() => onToggleLayer('ratschbankerl')} icon="bench" label="Ratschbankerl" count={openData.ratschbankerl.length} />
            <LayerToggle on={layers.fountains} onClick={() => onToggleLayer('fountains')} icon="drop" label="Fountains" count={openData.fountains.length} />
          </>
        )}
      </div>

      <div className="float float--bottom-left">
        <button type="button" className={`layer ${zones ? 'is-on' : ''}`} aria-pressed={zones} onClick={onZones}>
          <Icon name="layers" size={15} /> Districts
        </button>
        {zones && (
          <div className="zone-legend">
            <span>Quests done today</span>
            <span className="zone-scale">
              <small>fewer</small>
              {[0.12, 0.24, 0.36, 0.48].map((a) => (
                <i key={a} style={{ opacity: a * 1.6 }} />
              ))}
              <small>more</small>
            </span>
          </div>
        )}
      </div>

      {picking && (
        <div className="float float--hint" role="status">
          <Icon name="pin" size={16} /> Click on the map, or on a Ratschbankerl or fountain
        </div>
      )}
    </>
  )
}

function LayerToggle({ on, onClick, icon, label, count }: { on: boolean; onClick: () => void; icon: 'bench' | 'drop'; label: string; count: number }) {
  return (
    <button type="button" className={`layer ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={onClick}>
      <Icon name={icon} size={15} strokeWidth={2.2} />
      {label} <small>{count}</small>
    </button>
  )
}

export function Sheet({ title, onClose, children, tabs }: { title: ReactNode; onClose: () => void; children: ReactNode; tabs?: ReactNode }) {
  return (
    <aside className="sheet" aria-label={typeof title === 'string' ? title : 'Panel'}>
      <header className="sheet-head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close panel">
          <Icon name="x" size={18} />
        </button>
      </header>
      {tabs}
      <div className="sheet-body">{children}</div>
    </aside>
  )
}
