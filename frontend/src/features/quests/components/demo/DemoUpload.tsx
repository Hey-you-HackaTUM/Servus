import { Icon } from '../../../../shared/ui/Icon'
import { PictureDrop } from '../../../../shared/ui/PictureDrop'

const CAPTION_MAX = 60

export type DemoPicture = { src: string; caption: string }

type Props = {
  theme?: string // what this round is about
  upload: DemoPicture | null
  onChoose: (file: File) => void
  onCaption: (caption: string) => void
  onSend: () => void
  onBack: () => void
}

/** Choosing a picture for the demo battle. It is shown but never leaves the phone. */
export function DemoUpload({ theme, upload, onChoose, onCaption, onSend, onBack }: Props) {
  return (
    <div className="c-form">
      <h2 className="c-question">Your meme{theme ? `: ${theme}` : ''}</h2>
      <PictureDrop accept="image/*" preview={upload?.src ?? ''} onChoose={onChoose} />
      <input value={upload?.caption ?? ''} onChange={(e) => onCaption(e.target.value)} maxLength={CAPTION_MAX} placeholder="Add a line (optional)" disabled={!upload} />
      <div className="c-chips">
        <span>Checked before it shows up</span>
        <span>No faces or names, please</span>
      </div>
      <button type="button" className="c-btn" disabled={!upload} onClick={onSend}>
        Send <Icon name="send" size={16} />
      </button>
      <button type="button" className="c-link" onClick={onBack}>
        Back to voting
      </button>
    </div>
  )
}
