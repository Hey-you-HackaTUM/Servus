import { useListStickers } from '../../../api/generated/admin/admin'
import { useListChallenges } from '../../../api/generated/challenges/challenges'
import { POLL_MEDIUM_MS, POLL_SLOW_MS } from '../../../api/polling'
import { BACKEND_UNREACHABLE } from '../../../shared/lib/messages'
import { StickerMap } from './StickerMap'

/** The desk's home view: the map, once it is known which stickers there are and what they open. */
export function MapHome() {
  const stickers = useListStickers(undefined, { query: { refetchInterval: POLL_SLOW_MS } })
  const challenges = useListChallenges({ query: { refetchInterval: POLL_MEDIUM_MS } })

  if (stickers.data === undefined || challenges.data === undefined) {
    return <p className="work-note">{stickers.isError || challenges.isError ? BACKEND_UNREACHABLE : 'Loading the map…'}</p>
  }
  return <StickerMap stickers={stickers.data} challenges={challenges.data} />
}
