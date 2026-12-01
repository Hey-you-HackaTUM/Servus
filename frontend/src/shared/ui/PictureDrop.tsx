import { Icon } from './Icon'

type Props = {
  accept: string // the picture types the file dialog offers
  preview: string // address of the chosen picture, empty while none is chosen
  alt: string // what the chosen picture is, for people who cannot see it
  onChoose: (file: File) => void
}

/** The big field for choosing a picture from the phone. It shows the picture once one is chosen. */
export function PictureDrop({ accept, preview, alt, onChoose }: Props) {
  return (
    <label className={`c-drop ${preview ? 'has-image' : ''}`}>
      <input
        type="file"
        accept={accept}
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onChoose(file)
        }}
      />
      {preview ? (
        <img src={preview} alt={alt} />
      ) : (
        <>
          <Icon name="meme" size={34} strokeWidth={2} />
          <strong>Tap to choose a picture</strong>
          <span>Photo or screenshot from your phone</span>
        </>
      )}
    </label>
  )
}
