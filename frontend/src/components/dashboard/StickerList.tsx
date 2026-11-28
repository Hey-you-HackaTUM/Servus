import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getListTagsQueryKey, useCreateTag, useListTags } from '../../api/generated/admin/admin'
import { qrSvgUrl } from '../../api/tags'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'

type Props = { questId: string; isNew: boolean; place?: string }

/** The QR stickers of a quest: make one, download it for print, see how often it was scanned. */
export function StickerList({ questId, isNew, place }: Props) {
  const client = useQueryClient()
  const list = useListTags({ quest: questId }, { query: { enabled: !isNew, refetchInterval: 10_000 } })
  const create = useCreateTag({
    mutation: { onSuccess: () => client.invalidateQueries({ queryKey: getListTagsQueryKey() }) },
  })
  const [label, setLabel] = useState(place ?? '')
  const tags = list.data
  const offline = list.isError || create.isError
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
                <li key={t.id}>
                  <img src={qrSvgUrl(t.id)} alt={`QR code for ${t.url}`} />
                  <div>
                    <strong>{t.url.replace(/^https?:\/\//, '')}</strong>
                    <small>
                      {t.label || 'No place noted'} · {formatFull(t.scans)} {t.scans === 1 ? 'scan' : 'scans'}
                    </small>
                  </div>
                  <a className="sticker-download" href={qrSvgUrl(t.id, true)} download aria-label={`Download the QR code for ${t.url}`}>
                    <Icon name="external" size={14} /> SVG
                  </a>
                </li>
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
