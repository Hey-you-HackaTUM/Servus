import { Popup, useMap } from 'react-leaflet'
import { Icon } from '../../../../shared/ui/Icon'
import type { OpenPoint } from '../../lib/openData'
import type { PlaceDraft } from '../QuestMap'

type Props = { point: OpenPoint; kind: string; label: string; onPlace: (place: PlaceDraft) => void }

/** What a bench or fountain from open data is, with a button to put a quest there. */
export function OpenDataPopup({ point, kind, label, onPlace }: Props) {
  const map = useMap()
  return (
    <Popup closeButton={false} className="od-popup">
      <div className="od-popup-kind">{kind} · open data</div>
      <div className="od-popup-name">{point.name}</div>
      {point.district && <div className="od-popup-meta">{point.district}</div>}
      <button
        type="button"
        className="btn btn-primary btn-small"
        onClick={() => {
          map.closePopup()
          onPlace({ name: point.name, position: [point.lat, point.lng], source: `${kind} · open data` })
        }}
      >
        <Icon name={label === 'Use this place' ? 'check' : 'plus'} size={14} /> {label}
      </button>
    </Popup>
  )
}
