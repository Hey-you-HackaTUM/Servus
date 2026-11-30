import { useAddressSearch } from '../../hooks/useAddressSearch'
import type { AddressHit } from '../../lib/geocode'
import { Icon } from '../../../../shared/ui/Icon'

/** Address search (Photon / OpenStreetMap), limited to Munich, with suggestions while typing. */
export function AddressSearch({ onSelect }: { onSelect: (hit: AddressHit) => void }) {
  const { query, setQuery, hits, listOpen, choose, reopen, close } = useAddressSearch(onSelect)

  return (
    <div className="address">
      <div className="address-input">
        <Icon name="search" size={15} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={reopen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && hits[0]) choose(hits[0])
            if (e.key === 'Escape') close()
          }}
          placeholder="Address or place, e.g. Marienplatz 8"
          aria-label="Search an address in Munich"
        />
      </div>
      {listOpen && (
        <ul className="address-hits" role="listbox">
          {hits.length === 0 && <li className="address-empty">No address found in Munich</li>}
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
