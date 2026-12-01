import { useDeskPicture } from '../hooks/useDeskPicture'

type Props = {
  src: string // the picture's address under /api/admin/media
  alt: string
  className: string // gives the picture, and its empty place while it loads, their size
}

/** A picture from the desk's own storage, fetched with the access token. A click opens it in full size. */
export function DeskPicture({ src, alt, className }: Props) {
  const address = useDeskPicture(src)
  if (address === undefined) return <span className={`${className} is-loading`} />
  return (
    <a href={address} target="_blank" rel="noreferrer">
      <img className={className} src={address} alt={alt} />
    </a>
  )
}
