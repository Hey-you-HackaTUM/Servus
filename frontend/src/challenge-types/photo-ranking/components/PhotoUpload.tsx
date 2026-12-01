import { useEffect, useState } from 'react'
import { useUploadPhoto } from '../../../api/generated/photo-ranking/photo-ranking'
import { ToResults } from '../../../features/challenges/components/ToResults'
import { useCheckNotes } from '../../../features/moderation/hooks/useCheckNotes'
import { PICTURE_TYPES, shrinkImage } from '../../../shared/lib/image'
import { Done } from '../../../shared/ui/Done'
import { FlowFailure } from '../../../shared/ui/FlowFailure'
import { Icon } from '../../../shared/ui/Icon'
import { PictureDrop } from '../../../shared/ui/PictureDrop'
import type { PhotoWording } from '../lib/wording'

type Props = { slug: string; wording: PhotoWording; onBack: () => void }

/** A visitor's own picture for the ranking. It is reviewed before anyone can vote on it. */
export function PhotoUpload({ slug, wording, onBack }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const upload = useUploadPhoto()
  const notes = useCheckNotes(slug)

  useEffect(() => () => URL.revokeObjectURL(preview), [preview])

  const send = async () => {
    if (file) upload.mutate({ slug, data: { image: await shrinkImage(file) } })
  }

  if (upload.isSuccess)
    return (
      <Done title="Thanks!">
        <p>
          {notes.after} If it passes, your {wording.one} joins the {wording.contest}.
        </p>
        <ToResults slug={slug} sent stayLabel="Back to voting" onStay={onBack} />
      </Done>
    )

  return (
    <div className="c-form">
      <h2 className="c-question">Your {wording.one}</h2>
      <PictureDrop
        accept={PICTURE_TYPES}
        preview={preview}
        alt={`Your ${wording.one}`}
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
