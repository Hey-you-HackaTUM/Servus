// The desk's home view (#/) is a map of the stickers. The sticker that is picked on it stands in the address,
// so a sticker's row can lead to its marker. This file only knows the address; the map itself is features/map.

const PICKED = 'sticker'

/** The map with one sticker picked: "/?sticker=K7QP2". */
export function mapPath(code: string): string {
  return `/?${new URLSearchParams({ [PICKED]: code })}`
}

/** The code of the sticker that an address of the map picks, if any. */
export function pickedCode(search: URLSearchParams): string | null {
  return search.get(PICKED)
}
