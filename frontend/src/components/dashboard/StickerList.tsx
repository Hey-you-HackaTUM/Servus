import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getListTagsQueryKey, useCreateTag, useListTags, useUpdateTag } from '../../api/generated/admin/admin'
import type { Tag } from '../../api/generated/model'
import { POLL_SLOW_MS } from '../../api/polling'
import { qrSvgUrl } from '../../api/tags'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'

type Props = { questId: string; isNew: boolean; place?: string }

/** The QR stickers of a quest: make one, download it for print, see how often it was scanned. */
export function StickerList({ questId, isNew, place }: Props) {
  const client = useQueryClient()
  const list = useListTags({ quest: questId }, { query: { enabled: !isNew, refetchInterval: POLL_SLOW_MS } })
  const refresh = () => client.invalidateQueries({ queryKey: getListTagsQueryKey() })
  const create = useCreateTag({ mutation: { onSuccess: refresh } })
  const update = useUpdateTag({ mutation: { onSettled: refresh } })
  const [label, setLabel] = useState(place ?? '')
  const tags = list.data
  const offline = list.isError || create.isError || update.isError
  const busy = create.isPending

  const add = () => create.mutate({ data: { quest: questId, label: label.trim() } })

  return (
    <div className="field">
      <span>
        QR stickers <small>each one opens this quest</small>
      </span>
      {isNew ? (
        <p className="block-note">Save the quest first, then make its stickers.</p>
      ) : offline ? (
        <p className="block-note">The backend is not running, so no stickers can be made right now.</p>
      ) : (
        <>
          {tags && tags.length > 0 && (
            <ul className="stickers">
              {tags.map((t) => (
                <StickerRow key={t.id} tag={t} onPlace={(label) => update.mutate({ code: t.id, data: { label } })} />
              ))}
            </ul>
          )}
          <div className="sticker-new">
            <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} placeholder="Where will it hang? e.g. Mensa, coffee machine" />
            <button type="button" className="chip-toggle" disabled={busy} onClick={add}>
              <Icon name="plus" size={13} strokeWidth={2.6} /> New sticker
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/** One sticker. Its place (shown on the phone, top right) can be changed here; scans stay. */
function StickerRow({ tag, onPlace }: { tag: Tag; onPlace: (label: string) => void }) {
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
