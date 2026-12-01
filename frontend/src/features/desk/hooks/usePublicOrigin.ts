import { useListStickers } from '../../../api/generated/admin/admin'

/**
 * Where the public pages live, for the desk's links to them. The desk can be served from another
 * address than the public pages, and the backend names that address only inside the stickers' addresses;
 * while there is no sticker, the desk's own address is the best guess.
 */
export function usePublicOrigin(): string {
  const { data: stickers } = useListStickers()
  return stickers?.length ? new URL(stickers[0].url).origin : window.location.origin
}
