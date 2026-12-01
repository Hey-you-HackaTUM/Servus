/** A photo of the ranking, shown whole: nothing is cropped, because pictures such as memes carry text at their edges. */
export function PhotoPicture({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="c-meme">
      <div className="c-meme-img">
        <img src={src} alt={alt} />
      </div>
    </figure>
  )
}
