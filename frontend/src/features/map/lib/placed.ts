import type { Place, StickerResponse } from '../../../api/generated/model'

/** A sticker that someone has put on the map. */
export type PlacedSticker = StickerResponse & { place: Place }

export function isPlaced(sticker: StickerResponse): sticker is PlacedSticker {
  return sticker.place !== null
}
