import type { QuestPlace } from '../../lib/quest'
import { Icon } from '../../../../shared/ui/Icon'

type Props = { place: QuestPlace | null; picking: boolean; onStartPick: () => void }

/** The chosen place with its address and where it came from, or a hint how to choose one. */
export function PlaceSummary({ place, picking, onStartPick }: Props) {
  return (
    <div className={`place ${place ? 'has-place' : ''} ${picking ? 'is-picking' : ''}`}>
      <Icon name="pin" size={16} />
      <div>
        {place ? (
          <>
            <strong>{place.name}</strong>
            {place.address && <small className="place-address">{place.address}</small>}
            <small>{place.source ?? 'Drag the pin on the map to fine-tune'}</small>
          </>
        ) : (
          <>
            <strong>Search an address or click on the map</strong>
            <small>or pick a Ratschbankerl or fountain from open data</small>
          </>
        )}
      </div>
      {place && !picking && (
        <button type="button" className="link" onClick={onStartPick}>
          Move
        </button>
      )}
    </div>
  )
}
