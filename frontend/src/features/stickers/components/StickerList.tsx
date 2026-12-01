import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { getListStickersQueryKey, useCreateSticker, useListStickers, useUpdateSticker } from '../../../api/generated/admin/admin'
import { createStickerBodyCodeRegExp, createStickerBodyLabelMax } from '../../../api/generated/admin/admin.zod'
import { useListChallenges } from '../../../api/generated/challenges/challenges'
import { POLL_SLOW_MS } from '../../../api/polling'
import { matchesWhole } from '../../../shared/lib/matchesWhole'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import { StickerRow } from './StickerRow'

/** The QR stickers of a challenge: make one, print it, see how often it was scanned, pause it or point it elsewhere. */
export function StickerList({ slug }: { slug: string }) {
  const client = useQueryClient()
  const list = useListStickers({ challenge: slug }, { query: { refetchInterval: POLL_SLOW_MS } })
  const challenges = useListChallenges()
  const refresh = () => client.invalidateQueries({ queryKey: getListStickersQueryKey() })
  const create = useCreateSticker({
    mutation: {
      onSuccess: () => {
        setLabel('')
        setCode('')
        return refresh()
      },
    },
  })
  const update = useUpdateSticker({ mutation: { onSettled: refresh } })
  const [label, setLabel] = useState('')
  const [code, setCode] = useState('')
  const wanted = code.trim()
  const badCode = wanted !== '' && !matchesWhole(createStickerBodyCodeRegExp, wanted)
  const failure = badCode ? 'An address of your own has 3 to 16 letters, digits or hyphens.' : (create.error ?? update.error)?.detail

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!badCode) create.mutate({ data: { challengeSlug: slug, label: label.trim(), code: wanted || undefined } })
  }

  return (
    <section className="stickers-zone" aria-label="Stickers">
      <p className="block-note">
        A sticker is a printed QR code with a short address of its own. It opens this challenge, counts its scans, and can be pointed to another
        challenge later without reprinting.
      </p>
      {list.isError && <p className="form-error">{BACKEND_UNREACHABLE}</p>}
      {list.data?.length === 0 && <p className="sheet-note">No stickers yet. The challenge’s own QR code (see Overview) works without one.</p>}
      <ul className="stickers">
        {list.data?.map((sticker) => (
          <StickerRow key={sticker.code} sticker={sticker} challenges={challenges.data ?? []} onChange={(data) => update.mutate({ code: sticker.code, data })} />
        ))}
      </ul>

      <form className="sticker-new" onSubmit={add}>
        <label className="field">
          <span>Where will it hang?</span>
          <input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={createStickerBodyLabelMax} placeholder="e.g. coffee machine, entrance hall" />
        </label>
        <label className="field">
          <span>
            Address <small>optional</small>
          </span>
          <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="random, e.g. K7QP2" />
        </label>
        <button type="submit" className="btn btn-primary" disabled={create.isPending}>
          <Icon name="plus" size={16} /> New sticker
        </button>
      </form>
      {(failure !== undefined || create.isError || update.isError) && (
        <p className="form-error" role="alert">
          {failure || TRY_AGAIN}
        </p>
      )}
    </section>
  )
}
