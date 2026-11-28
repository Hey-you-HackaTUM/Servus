import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { addMeme, useDeleteMeme, useListMemes, useUpdateMeme } from '../../api/generated/admin/admin'
import type { AdminMeme } from '../../api/generated/model'
import { ApiError } from '../../api/http'
import { shrinkImage } from '../../lib/image'
import { Icon } from '../../lib/icons'

/** All memes of the battle: add new ones at any time, rename, approve or remove them. */
export function MemeManager() {
  const client = useQueryClient()
  const { data: memes, isError } = useListMemes({ query: { refetchInterval: 5000 } })
  const [progress, setProgress] = useState<string | null>(null)
  const [failed, setFailed] = useState<string[]>([])
  const refresh = () => client.invalidateQueries()
  const onError = () => setFailed(['That didn’t work. Please try again.'])
  const update = useUpdateMeme({ mutation: { onSettled: refresh, onError } })
  const remove = useDeleteMeme({ mutation: { onSettled: refresh, onError } })

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const files = [...(input.files ?? [])]
    const errors: string[] = []
    setFailed([])
    for (const [index, file] of files.entries()) {
      setProgress(`Uploading ${index + 1} of ${files.length}…`)
      try {
        // the file name makes a first title; it can be changed below
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 60)
        await addMeme({ image: await shrinkImage(file), title }, { headers: { 'X-Quest-Desk': '1' } })
      } catch (error) {
        errors.push(`${file.name}: ${error instanceof ApiError && error.detail ? error.detail : 'upload failed'}`)
      }
    }
    input.value = ''
    setProgress(null)
    setFailed(errors)
    refresh()
  }

  const sorted = [...(memes ?? [])].sort((a, b) => Number(a.status === 'approved') - Number(b.status === 'approved') || b.rating - a.rating)

  return (
    <section className="memes" aria-label="Memes in the battle">
      <label className={`btn btn-primary memes-add ${progress ? 'is-busy' : ''}`}>
        <Icon name="plus" size={16} /> {progress ?? 'Add memes'}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={progress !== null} onChange={upload} />
      </label>
      <p className="block-note">Your uploads are live at once. Visitor uploads show up here and under Moderation.</p>
      {failed.map((message) => (
        <p key={message} className="memes-error" role="alert">
          {message}
        </p>
      ))}
      {isError && <p className="memes-error">Backend unreachable</p>}
      <ul className="memes-list">
        {sorted.map((meme) => (
          <MemeRow
            key={meme.id}
            meme={meme}
            onRename={(title) => update.mutate({ memeId: meme.id, data: { title } })}
            onApprove={() => update.mutate({ memeId: meme.id, data: { status: 'approved' } })}
            onDelete={() => {
              if (window.confirm(`Delete “${meme.title || 'this meme'}” for good?`)) remove.mutate({ memeId: meme.id })
            }}
          />
        ))}
      </ul>
    </section>
  )
}

type RowProps = { meme: AdminMeme; onRename: (title: string) => void; onApprove: () => void; onDelete: () => void }

function MemeRow({ meme, onRename, onApprove, onDelete }: RowProps) {
  const [title, setTitle] = useState<string | null>(null) // only set while typing
  return (
    <li className={meme.status === 'pending' ? 'is-pending' : ''}>
      <a href={meme.src} target="_blank" rel="noreferrer">
        <img src={meme.src} alt="" loading="lazy" />
      </a>
      <div>
        <input
          value={title ?? meme.title}
          maxLength={60}
          placeholder="Title"
          aria-label="Meme title"
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => {
            if (title !== null && title.trim() !== meme.title) onRename(title.trim())
            setTitle(null)
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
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
