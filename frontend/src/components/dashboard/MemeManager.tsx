import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { addMeme, useDeleteMeme, useListMemes, useUpdateMeme } from '../../api/generated/admin/admin'
import type { AdminMeme } from '../../api/generated/model'
import { ApiError, DESK_HEADERS } from '../../api/http'
import { POLL_MEDIUM_MS } from '../../api/polling'
import { PICTURE_TYPES, shrinkImage } from '../../lib/image'
import { Icon } from '../../lib/icons'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../lib/messages'

const PICTURE = /\.(jpe?g|png|webp|gif)$/i


/** All files inside dropped folders (and dropped files). Must start inside the drop event. */
async function droppedFiles(items: DataTransferItemList): Promise<File[]> {
  const entries = [...items].map((item) => item.webkitGetAsEntry()).filter((e): e is FileSystemEntry => e !== null)
  const files: File[] = []
  const walk = async (entry: FileSystemEntry): Promise<void> => {
    if (entry.isFile) {
      files.push(await new Promise<File>((ok, fail) => (entry as FileSystemFileEntry).file(ok, fail)))
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader()
      // a folder is read in batches (about 100 entries each) until an empty batch comes back
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((ok, fail) => reader.readEntries(ok, fail))
        if (batch.length === 0) break
        for (const child of batch) await walk(child)
      }
    }
  }
  for (const entry of entries) await walk(entry)
  return files
}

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

type RowProps = { meme: AdminMeme; onApprove: () => void; onDelete: () => void }

/** One meme. No title for now: titles could carry names, so they are neither shown nor asked for. */
function MemeRow({ meme, onApprove, onDelete }: RowProps) {
  return (
    <li className={meme.status === 'pending' ? 'is-pending' : ''}>
      <a href={meme.src} target="_blank" rel="noreferrer">
        <img src={meme.src} alt="" loading="lazy" />
      </a>
      <div>
        <small>
          {meme.status === 'pending'
            ? 'Waiting for your OK'
            : meme.status === 'rejected'
              ? 'Rejected, not public (details in Moderation)'
              : `${meme.duels} duels · ${meme.wins} won · score ${Math.round(meme.rating)}`}
        </small>
        <span>
          {meme.status !== 'approved' && (
            <button type="button" className="btn btn-primary btn-small" onClick={onApprove}>
              Approve
            </button>
          )}
          <button type="button" className="btn btn-quiet btn-small" onClick={onDelete}>
            Delete
          </button>
        </span>
      </div>
    </li>
  )
}
