import { useState } from 'react'
import type { Tag } from '../../../api/generated/model'
import { qrSvgUrl } from '../lib/qrSvgUrl'
import { formatFull } from '../../../shared/lib/format'
import { Icon } from '../../../shared/ui/Icon'

/** One sticker. Its place (shown on the phone, top right) can be changed here; scans stay. */
export function StickerRow({ tag, onPlace }: { tag: Tag; onPlace: (label: string) => void }) {
  const [place, setPlace] = useState<string | null>(null) // only set while typing
  return (
    <li>
      <img src={qrSvgUrl(tag.id)} alt={`QR code for ${tag.url}`} />
      <div>
        <strong>{tag.url.replace(/^https?:\/\//, '')}</strong>
        <input
          className="sticker-place"
          value={place ?? tag.label}
          maxLength={80}
          placeholder="Where does it hang?"
          aria-label={`Place of sticker ${tag.id.toLowerCase()}`}
          onChange={(e) => setPlace(e.target.value)}
          onBlur={() => {
            if (place !== null && place.trim() !== tag.label) onPlace(place.trim())
            setPlace(null)
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <small>
          {formatFull(tag.scans)} {tag.scans === 1 ? 'scan' : 'scans'}
        </small>
      </div>
      <a className="sticker-download" href={qrSvgUrl(tag.id, true)} download aria-label={`Download the QR code for ${tag.url}`}>
        <Icon name="external" size={14} /> SVG
      </a>
    </li>
  )
}
