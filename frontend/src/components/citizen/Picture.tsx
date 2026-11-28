import type { MemeEntry } from '../../mocks/dashboardData'
import { MemeArt } from './MemeArt'

/** A picture shown whole (never cropped): memes keep their text at the top and bottom. */
export function Picture({ entry, small, showCaption }: { entry: MemeEntry; small?: boolean; showCaption?: boolean }) {
  // big cards: memes carry their text inside the image; small cards (top 3) always get a line of text
  const caption = small ? entry.caption || entry.alt || '' : entry.caption && (showCaption || !entry.src) ? entry.caption : ''
  return (
    <figure className={`c-meme ${small ? 'c-meme--small' : ''}`}>
      <div className="c-meme-img">
        {entry.src ? <img src={entry.src} alt={entry.alt || entry.caption || 'Meme'} loading="lazy" /> : <MemeArt template={entry.art ?? 'brezn'} />}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
