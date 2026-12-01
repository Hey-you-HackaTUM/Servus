import type { ChallengeResponse, StickerResponse } from '../../../api/generated/model'
import { shortAddress } from '../../stickers/lib/stickerText'

type Props = {
  stickers: StickerResponse[] // those without a place
  challenges: Map<string, ChallengeResponse> // by slug
  picked: string | null // code of the sticker that is being placed
  onPick: (code: string) => void
}

/** The stickers nobody has put on the map yet. Picking one starts placing it. */
export function UnplacedStickers({ stickers, challenges, picked, onPick }: Props) {
  return (
    <section className="map-box unplaced" aria-label="Stickers that are not on the map yet">
      <h2>
        Not on the map yet <span className="pill-count">{stickers.length}</span>
      </h2>
      <ul>
        {stickers.map((sticker) => (
          <li key={sticker.code}>
            <button type="button" className={sticker.code === picked ? 'is-on' : ''} aria-pressed={sticker.code === picked} onClick={() => onPick(sticker.code)}>
              <strong>{sticker.label || shortAddress(sticker)}</strong>
              <small>{challenges.get(sticker.challengeSlug)?.title ?? sticker.challengeSlug}</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
