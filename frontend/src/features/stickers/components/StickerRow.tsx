import { useState } from 'react'
import { Link } from 'react-router'
import { updateStickerBodyLabelMax } from '../../../api/generated/admin/admin.zod'
import type { ChallengeResponse, StickerResponse, UpdateStickerRequest } from '../../../api/generated/model'
import { getGetStickerQrCodeUrl } from '../../../api/generated/stickers/stickers'
import { Icon } from '../../../shared/ui/Icon'
import { mapPath } from '../lib/mapPath'
import { scanCount, shortAddress } from '../lib/stickerText'

type Props = {
  sticker: StickerResponse
  challenges: ChallengeResponse[] // where the sticker can point to
  onChange: (changes: UpdateStickerRequest) => void
}

/** One sticker: its QR code and address, where it hangs, how often it was scanned, and what it opens. */
export function StickerRow({ sticker, challenges, onChange }: Props) {
  const [place, setPlace] = useState<string | null>(null) // only set while typing
  const address = shortAddress(sticker)
  return (
    <li className={sticker.active ? '' : 'is-paused'}>
      <img src={getGetStickerQrCodeUrl(sticker.code)} alt={`QR code for ${address}`} />
      <div>
        <strong>{address}</strong>
        <input
          className="sticker-place"
          value={place ?? sticker.label}
          maxLength={updateStickerBodyLabelMax}
          placeholder="Where does it hang?"
          aria-label={`Place of the sticker ${address}`}
          onChange={(event) => setPlace(event.target.value)}
          onBlur={() => {
            if (place !== null && place.trim() !== sticker.label) onChange({ label: place.trim() })
            setPlace(null)
          }}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        />
        <small>
          {scanCount(sticker.scans)}
          {!sticker.active && ' · paused: scanning it leads nowhere'}
        </small>
      </div>
      <div className="sticker-actions">
        <label className="switch switch--small">
          <input type="checkbox" checked={sticker.active} onChange={(event) => onChange({ active: event.target.checked })} />
          <span className="switch-track" />
          <span>{sticker.active ? 'Active' : 'Paused'}</span>
        </label>
        <label className="sticker-target">
          Opens
          <select value={sticker.challengeSlug} onChange={(event) => onChange({ challengeSlug: event.target.value })}>
            {challenges.map((challenge) => (
              <option key={challenge.slug} value={challenge.slug}>
                {challenge.title}
              </option>
            ))}
          </select>
        </label>
        <Link className="sticker-download" to={mapPath(sticker.code)}>
          <Icon name="pin" size={14} /> {sticker.place === null ? 'Put on the map' : 'Show on the map'}
        </Link>
        <a className="sticker-download" href={getGetStickerQrCodeUrl(sticker.code, { download: true })} download>
          <Icon name="external" size={14} /> QR code (SVG)
        </a>
      </div>
    </li>
  )
}
