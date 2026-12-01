import { useState } from 'react'
import { updatePhotoBodyTitleMax } from '../../../api/generated/admin/admin.zod'
import type { AdminPhotoResponse } from '../../../api/generated/model'
import { DeskPicture } from '../../../features/identity/components/DeskPicture'
import { duelRecord } from '../lib/duelRecord'

type Props = { photo: AdminPhotoResponse; onRename: (title: string) => void; onDelete: () => void }

/** One photo in the quest desk: its picture, the team's own label for it, and how it is doing. */
export function PhotoRow({ photo, onRename, onDelete }: Props) {
  const [title, setTitle] = useState<string | null>(null) // only set while typing
  return (
    <li className={photo.status === 'PENDING' ? 'is-pending' : ''}>
      <DeskPicture className="photo-thumb" src={photo.src} alt="" />
      <div>
        <input
          value={title ?? photo.title}
          maxLength={updatePhotoBodyTitleMax}
          placeholder="Your label (only the team sees it)"
          aria-label="Label of this photo"
          onChange={(event) => setTitle(event.target.value)}
          onBlur={() => {
            if (title !== null && title.trim() !== photo.title) onRename(title.trim())
            setTitle(null)
          }}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        />
        <small>
          {photo.status === 'PENDING'
            ? 'Waiting for its review (see Review)'
            : photo.status === 'REJECTED'
              ? 'Rejected, not public (see Review)'
              : `Score ${photo.score} · ${duelRecord(photo)}`}
        </small>
        <span>
          <button type="button" className="btn btn-quiet btn-small" onClick={onDelete}>
            Delete
          </button>
        </span>
      </div>
    </li>
  )
}
