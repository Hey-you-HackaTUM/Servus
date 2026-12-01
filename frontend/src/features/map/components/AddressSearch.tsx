import type { Place } from '../../../api/generated/model'
import { Icon } from '../../../shared/ui/Icon'
import { useAddressSearch } from '../hooks/useAddressSearch'
import type { AddressHit } from '../lib/geocode'

type Props = {
  onSelect: (hit: AddressHit) => void
  near: () => Place | null // where the map is looking, to find places nearby first
}

/** Address search (Photon on OpenStreetMap data), with suggestions while typing. */
export function AddressSearch({ onSelect, near }: Props) {
  const { query, setQuery, hits, listOpen, choose, reopen, close } = useAddressSearch(onSelect, near)

  return (
    <div className="address">
      <div className="address-input">
        <Icon name="search" size={15} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={reopen}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && hits[0]) choose(hits[0])
            if (event.key === 'Escape') close()
          }}
          placeholder="Search an address or a place"
          aria-label="Search an address or a place"
        />
      </div>
      {listOpen && (
        <ul className="address-hits" role="listbox">
          {hits.length === 0 && <li className="address-empty">Nothing found by that name</li>}
          {hits.map((hit, i) => (
            <li key={`${hit.label}-${i}`}>
              <button type="button" role="option" aria-selected={i === 0} onClick={() => choose(hit)}>
                <Icon name="pin" size={14} />
                <span>
                  <strong>{hit.label}</strong>
                  <small>{hit.address}</small>
                </span>
              </button>
            </li>
          ))}
          <li className="address-credit">Addresses: OpenStreetMap via Photon</li>
        </ul>
      )}
    </div>
  )
}
