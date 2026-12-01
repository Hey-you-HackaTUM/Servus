import { useQueryClient } from '@tanstack/react-query'
import { getListStickersQueryKey, usePlaceSticker, useRemoveStickerPlace } from '../../../api/generated/admin/admin'
import type { Place, StickerResponse } from '../../../api/generated/model'

/**
 * Putting a sticker on the map, moving it and taking it off. The map shows the new place at once, so a
 * marker stays where it was dropped; whatever the server answers, the list is fetched again afterwards,
 * which also takes a refused change back.
 */
export function useStickerPlaces() {
  const client = useQueryClient()
  const all = getListStickersQueryKey()

  const showAt = async (code: string, place: Place | null) => {
    await client.cancelQueries({ queryKey: all }) // a list that is on its way would put the old place back
    client.setQueryData<StickerResponse[]>(all, (stickers) => stickers?.map((sticker) => (sticker.code === code ? { ...sticker, place } : sticker)))
  }
  const fetchAgain = () => client.invalidateQueries({ queryKey: all })

  const put = usePlaceSticker({ mutation: { onMutate: ({ code, data }) => showAt(code, data), onSettled: fetchAgain } })
  const remove = useRemoveStickerPlace({ mutation: { onMutate: ({ code }) => showAt(code, null), onSettled: fetchAgain } })

  return {
    put: (code: string, place: Place) => put.mutate({ code, data: place }),
    takeOff: (code: string) => remove.mutate({ code }),
    failure: put.error ?? remove.error,
  }
}
