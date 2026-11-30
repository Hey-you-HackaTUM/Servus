import { useEffect, useState } from 'react'
import { useUploadMeme } from '../../api/generated/challenges/challenges'
import type { ApiError } from '../../api/http'
import { useCheckNotes } from '../../hooks/useCheckNotes'
import { Icon } from '../../lib/icons'
import { PICTURE_TYPES, shrinkImage } from '../../lib/image'
import { Done } from './Done'
import { FlowFailure } from './FlowFailure'
import { PictureDrop } from './PictureDrop'
import { ToOverview } from './ToOverview'

/** A visitor's own meme for the battle. It passes moderation before anyone can vote on it. */
export function MemeUpload({ onBack }: { onBack: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const upload = useUploadMeme<ApiError>()
  const notes = useCheckNotes()

  useEffect(() => () => URL.revokeObjectURL(preview), [preview])

  const send = async () => {
    if (file) upload.mutate({ data: { image: await shrinkImage(file) } })
  }

  if (upload.isSuccess)
    return (
      <Done title="Thanks!">
        <p>{notes.after} If it passes, your meme joins the battle.</p>
        <ToOverview scene="memes" sent stayLabel="Back to voting" onStay={onBack} />
      </Done>
    )

  return (
    <div className="c-form">
      <h2 className="c-question">Your meme</h2>
      <PictureDrop
        accept={PICTURE_TYPES}
        preview={preview}
        onChoose={(chosen) => {
          setFile(chosen)
          setPreview(URL.createObjectURL(chosen))
          upload.reset()
        }}
      />
      <div className="c-chips">
        <span>{notes.chip}</span>
        <span>No faces or names, please</span>
      </div>
      <button type="button" className="c-btn" disabled={!file || upload.isPending} onClick={send}>
        {upload.isPending ? 'Uploading…' : 'Send'} <Icon name="send" size={16} />
      </button>
      <FlowFailure error={upload.error} />
      <button type="button" className="c-link" onClick={onBack}>
        Back to voting
      </button>
    </div>
  )
}
