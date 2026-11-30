import type { Meme } from '../../../api/generated/model'

/** A meme of the battle, shown whole. */
export function MemePicture({ meme }: { meme: Meme }) {
  return (
    <figure className="c-meme">
      <div className="c-meme-img">
        <img src={meme.src} alt="Meme" />
      </div>
    </figure>
  )
}
