import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { addPhoto, useDeletePhoto, useListPhotos, useUpdatePhoto } from '../../../api/generated/admin/admin'
import { addPhotoQueryTitleMax } from '../../../api/generated/admin/admin.zod'
import type { PhotoRankingSettings } from '../../../api/generated/model'
import { ApiError, DESK_HEADERS } from '../../../api/http'
import { POLL_MEDIUM_MS } from '../../../api/polling'
import type { ChallengeOf } from '../../../features/challenges/lib/design'
import { PICTURE_TYPES, shrinkImage } from '../../../shared/lib/image'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import { droppedFiles } from '../lib/droppedFiles'
import { PhotoRow } from './PhotoRow'

const PICTURE = /\.(jpe?g|png|webp|gif)$/i

/** All photos of a ranking: add new ones at any time (single pictures or whole folders), label or remove them. */
export function PhotoManager({ challenge }: { challenge: ChallengeOf<PhotoRankingSettings> }) {
  const { slug } = challenge
  const client = useQueryClient()
  const { data: photos, isError } = useListPhotos(slug, { query: { refetchInterval: POLL_MEDIUM_MS } })
  const [progress, setProgress] = useState<string | null>(null)
  const [failed, setFailed] = useState<string[]>([])
  const [summary, setSummary] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const refresh = () => client.invalidateQueries()
  const onError = (error: unknown) => setFailed([error instanceof ApiError && error.detail ? error.detail : TRY_AGAIN])
  const rename = useUpdatePhoto({ mutation: { onSettled: refresh, onError } })
  const remove = useDeletePhoto({ mutation: { onSettled: refresh, onError } })

  // One by one through the normal upload, so a folder of any size works and one bad file stops nothing.
  const uploadAll = async (chosen: File[]) => {
    if (progress !== null) return
    const pictures = chosen.filter((file) => !file.name.startsWith('.') && PICTURE.test(file.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    // the same file twice in one upload (e.g. a folder with copies in subfolders) goes up once
    const fresh = pictures.filter((file, i) => pictures.findIndex((other) => other.name === file.name && other.size === file.size) === i)
    const errors: string[] = []
    setFailed([])
    setSummary(null)
    for (const [index, file] of fresh.entries()) {
      setProgress(`Uploading ${index + 1} of ${fresh.length}…`)
      try {
        // the file name becomes the label: only the team sees it, and it can be changed
        const title = file.name.replace(PICTURE, '').slice(0, addPhotoQueryTitleMax)
        await addPhoto(slug, { image: await shrinkImage(file) }, { title }, { headers: DESK_HEADERS })
      } catch (error) {
        errors.push(`${file.name}: ${error instanceof ApiError && error.detail ? error.detail : 'upload failed'}`)
      }
    }
    const notes = [`${fresh.length - errors.length} added`]
    if (pictures.length > fresh.length) notes.push(`${pictures.length - fresh.length} duplicates skipped`)
    if (chosen.length > pictures.length) notes.push(`${chosen.length - pictures.length} skipped (not JPEG, PNG, WebP or GIF)`)
    setProgress(null)
    setFailed(errors)
    setSummary(notes.join(' · '))
    refresh()
  }

  const fromInput = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])]
    event.target.value = ''
    uploadAll(files)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    const plain = [...event.dataTransfer.files] // browsers without folder support still give the dropped files
    droppedFiles(event.dataTransfer.items).then((found) => uploadAll(found.length ? found : plain))
  }

  // what waits for its review first, then the ranking
  const sorted = [...(photos ?? [])].sort((a, b) => Number(a.status === 'APPROVED') - Number(b.status === 'APPROVED') || b.score - a.score || b.rating - a.rating)

  return (
    <section
      className={`memes ${dragging ? 'is-dragging' : ''}`}
      aria-label="Photos of the ranking"
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
      }}
      onDrop={onDrop}
    >
      <h3>Photos {photos && <small>{photos.length}</small>}</h3>
      <div className="memes-actions">
        <label className={`btn btn-primary memes-add ${progress ? 'is-busy' : ''}`}>
          <Icon name="plus" size={16} /> {progress ?? 'Add pictures'}
          <input type="file" accept={PICTURE_TYPES} multiple disabled={progress !== null} onChange={fromInput} />
        </label>
        <label className={`btn btn-ghost memes-add ${progress ? 'is-busy' : ''}`}>
          <Icon name="layers" size={16} /> Add a folder
          {/* webkitdirectory lets people pick a whole folder (all browsers support it, React has no prop for it) */}
          <input type="file" multiple disabled={progress !== null} onChange={fromInput} ref={(input) => input?.setAttribute('webkitdirectory', '')} />
        </label>
      </div>
      <p className="block-note">Or drop pictures or a whole folder here. Your uploads take part at once; what visitors upload waits under Review.</p>
      {summary && <p className="memes-summary">{summary}</p>}
      {failed.map((message) => (
        <p key={message} className="form-error" role="alert">
          {message}
        </p>
      ))}
      {isError && <p className="form-error">{BACKEND_UNREACHABLE}</p>}
      <ul className="memes-list">
        {sorted.map((photo) => (
          <PhotoRow
            key={photo.id}
            photo={photo}
            onRename={(title) => rename.mutate({ slug, id: photo.id, data: { title } })}
            onDelete={() => {
              if (window.confirm('Delete this photo for good?')) remove.mutate({ slug, id: photo.id })
            }}
          />
        ))}
      </ul>
    </section>
  )
}
