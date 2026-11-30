import type { QuestPlace } from '../../lib/quest'
import { Icon } from '../../../../shared/ui/Icon'
import { AddressSearch } from './AddressSearch'
import { PlaceSummary } from './PlaceSummary'
import { RadiusField } from './RadiusField'

type Props = {
  place: QuestPlace | null
  radius: number
  picking: boolean // the map is waiting for a click
  anywhere: boolean // no fixed spot
  onAtPlace: () => void
  onAnywhere: () => void
  onStartPick: () => void
  onSetPlace: (place: QuestPlace) => void
  onRadius: (radius: number) => void
}

/** Where the quest happens: at a place (address search, map, open data, with a radius) or anywhere in Munich. */
export function PlaceField({ place, radius, picking, anywhere, onAtPlace, onAnywhere, onStartPick, onSetPlace, onRadius }: Props) {
  return (
    <div className="field">
      <span>Where</span>
      <div className="segmented segmented--full">
        <button type="button" className={!anywhere ? 'is-active' : ''} aria-pressed={!anywhere} onClick={onAtPlace}>
          <Icon name="pin" size={14} /> At a place
        </button>
        <button type="button" className={anywhere ? 'is-active' : ''} aria-pressed={anywhere} onClick={onAnywhere}>
          <Icon name="target" size={14} /> Anywhere
        </button>
      </div>
      {anywhere && (
        <p className="where-note">
          No fixed spot: people do it wherever they are. Every sticker in Munich can lead to this quest.
        </p>
      )}
      {!anywhere && (
        <>
          <AddressSearch onSelect={(hit) => onSetPlace({ name: hit.label, position: hit.position, address: hit.address, source: 'Address search' })} />
          <PlaceSummary place={place} picking={picking} onStartPick={onStartPick} />
          {place && <RadiusField radius={radius} onChange={onRadius} />}
        </>
      )}
    </div>
  )
}
