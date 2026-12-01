import { Icon } from '../../../shared/ui/Icon'
import type { OpenData } from '../lib/openData'
import { LayerToggle } from './LayerToggle'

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
