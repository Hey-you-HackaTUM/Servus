import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { addMeme, useDeleteMeme, useListMemes, useUpdateMeme } from '../../../api/generated/admin/admin'
import { ApiError, DESK_HEADERS } from '../../../api/http'
import { POLL_MEDIUM_MS } from '../../../api/polling'
import { droppedFiles } from '../lib/droppedFiles'
import { PICTURE_TYPES, shrinkImage } from '../../../shared/lib/image'
import { Icon } from '../../../shared/ui/Icon'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'
import { MemeRow } from './MemeRow'

const PICTURE = /\.(jpe?g|png|webp|gif)$/i

/** All memes of the battle: add new ones at any time (single pictures or whole folders), approve or remove them. */
export function MemeManager() {
  const client = useQueryClient()
  const { data: memes, isError } = useListMemes({ query: { refetchInterval: POLL_MEDIUM_MS } })
  const [progress, setProgress] = useState<string | null>(null)
  const [failed, setFailed] = useState<string[]>([])
  const [summary, setSummary] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const refresh = () => client.invalidateQueries()
  const onError = () => setFailed([TRY_AGAIN])
  const update = useUpdateMeme({ mutation: { onSettled: refresh, onError } })
  const remove = useDeleteMeme({ mutation: { onSettled: refresh, onError } })

  // One by one through the normal upload, so a folder of any size works and one bad file stops nothing.
  const uploadAll = async (chosen: File[]) => {
    if (progress !== null) return
    const pictures = chosen
      .filter((f) => !f.name.startsWith('.') && PICTURE.test(f.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    // the same file twice in one upload (e.g. a folder with copies in subfolders) goes up once
    const fresh = pictures.filter((f, i) => pictures.findIndex((g) => g.name === f.name && g.size === f.size) === i)
    const errors: string[] = []
    setFailed([])
    setSummary(null)
    for (const [index, file] of fresh.entries()) {
      setProgress(`Uploading ${index + 1} of ${fresh.length}…`)
      try {
        // no title: file names can carry names of people, and titles are not shown for now
        await addMeme({ image: await shrinkImage(file) }, { headers: DESK_HEADERS })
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

  const fromInput = (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    uploadAll(files)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const plain = [...e.dataTransfer.files] // browsers without folder support still give the dropped files
    droppedFiles(e.dataTransfer.items).then((found) => uploadAll(found.length ? found : plain))
  }

  const sorted = [...(memes ?? [])].sort((a, b) => Number(a.status === 'approved') - Number(b.status === 'approved') || b.rating - a.rating)

  return (
    <section
      className={`memes ${dragging ? 'is-dragging' : ''}`}
      aria-label="Memes in the battle"
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
      }}
      onDrop={onDrop}
    >
      <div className="memes-actions">
        <label className={`btn btn-primary memes-add ${progress ? 'is-busy' : ''}`}>
          <Icon name="plus" size={16} /> {progress ?? 'Add pictures'}
          <input type="file" accept={PICTURE_TYPES} multiple disabled={progress !== null} onChange={fromInput} />
        </label>
        <label className={`btn btn-quiet memes-add ${progress ? 'is-busy' : ''}`}>
          <Icon name="layers" size={16} /> Add a folder
          {/* webkitdirectory lets people pick a whole folder (all browsers support it, React has no prop for it) */}
          <input type="file" multiple disabled={progress !== null} onChange={fromInput} ref={(el) => el?.setAttribute('webkitdirectory', '')} />
        </label>
      </div>
      <p className="block-note">
        Or drop pictures or a whole folder here. Your uploads are live at once;
        visitor uploads show up here and under Moderation.
      </p>
      {summary && <p className="memes-summary">{summary}</p>}
      {failed.map((message) => (
        <p key={message} className="memes-error" role="alert">
          {message}
        </p>
      ))}
      {isError && <p className="memes-error">{BACKEND_UNREACHABLE}</p>}
      <ul className="memes-list">
        {sorted.map((meme) => (
          <MemeRow
            key={meme.id}
            meme={meme}
            onApprove={() => update.mutate({ memeId: meme.id, data: { status: 'approved' } })}
            onDelete={() => {
              if (window.confirm('Delete this meme for good?')) remove.mutate({ memeId: meme.id })
            }}
          />
        ))}
      </ul>
    </section>
  )
}
