import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  useDecideItem,
  useDeleteCompliment,
  useDeleteMeme,
  useGetModeration,
  useRecheckItem,
  useUpdateModerationSettings,
} from '../../../api/generated/admin/admin'
import type { ModerationItem } from '../../../api/generated/model'
import { DESK_HEADERS } from '../../../api/http'
import { POLL_FAST_MS } from '../../../api/polling'
import { Icon } from '../../../shared/ui/Icon'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'
import { needsPerson } from '../lib/needsPerson'
import { ModerationCard } from './ModerationCard'

type Tab = 'open' | 'approved' | 'rejected'

/** Every submission, what the AI said about it and who decided. The team can step in at any time. */
export function ModerationPanel({ now }: { now: number }) {
  const client = useQueryClient()
  const { data, isError } = useGetModeration({ query: { refetchInterval: POLL_FAST_MS } })
  const [tab, setTab] = useState<Tab>('open')
  const [failed, setFailed] = useState(false)
  const handlers = { mutation: { onSuccess: () => setFailed(false), onError: () => setFailed(true), onSettled: () => client.invalidateQueries() } }
  const decide = useDecideItem(handlers)
  const recheck = useRecheckItem({ ...handlers, request: { headers: DESK_HEADERS } })
  const settings = useUpdateModerationSettings(handlers)
  const removeCompliment = useDeleteCompliment(handlers)
  const removeMeme = useDeleteMeme(handlers)

  if (!data) return <p className="sheet-note">{isError ? `${BACKEND_UNREACHABLE}.` : 'Loading…'}</p>

  const lists: Record<Tab, ModerationItem[]> = {
    open: data.items.filter((i) => i.status === 'pending').sort((a, b) => Number(a.checking) - Number(b.checking) || a.created_at - b.created_at),
    approved: data.items.filter((i) => i.status === 'approved'),
    rejected: data.items.filter((i) => i.status === 'rejected'),
  }
  const waiting = data.items.filter(needsPerson).length
  const auto = data.ai.mode === 'auto'

  return (
    <section className="mod" aria-label="Moderation">
      <div className={`mod-ai ${data.ai.enabled ? '' : 'is-off'}`}>
        {data.ai.enabled ? (
          <>
            <label className="switch">
              <input
                type="checkbox"
                checked={auto}
                disabled={settings.isPending}
                onChange={(e) => settings.mutate({ data: { mode: e.target.checked ? 'auto' : 'suggest' } })}
              />
              <span className="switch-track" />
              <span>
                AI decides clear cases
                <small>
                  {auto
                    ? 'Unclear ones wait for you. You can overrule every decision.'
                    : 'The AI only advises. Nothing is published without you.'}
                </small>
              </span>
            </label>
            <small className="mod-model">Model: {data.ai.model}</small>
          </>
        ) : (
          <p>
            <Icon name="alert" size={14} /> The AI check is not set up. A person reviews every submission.
          </p>
        )}
      </div>

      <div className="tabs" role="tablist">
        {(
          [
            ['open', 'Needs you', waiting],
            ['approved', 'Approved', lists.approved.length],
            ['rejected', 'Rejected', lists.rejected.length],
          ] as const
        ).map(([id, label, count]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
            {label} <span>{count}</span>
          </button>
        ))}
      </div>

      {failed && (
        <p className="memes-error" role="alert">
          {TRY_AGAIN}
        </p>
      )}
      {lists[tab].length === 0 && (
        <p className="sheet-note">{tab === 'open' ? 'All caught up. New submissions appear here.' : 'Nothing here yet.'}</p>
      )}
      <ul className="review-list">
        {lists[tab].map((item) => (
          <ModerationCard
            key={`${item.kind}-${item.id}`}
            item={item}
            now={now}
            onDecide={(status, text) => decide.mutate({ kind: item.kind, itemId: item.id, data: { status, text } })}
            onRecheck={data.ai.enabled ? () => recheck.mutate({ kind: item.kind, itemId: item.id }) : undefined}
            onDelete={() => {
              if (!window.confirm('Delete for good? The entry and its history are removed.')) return
              if (item.kind === 'meme') removeMeme.mutate({ memeId: item.id })
              else removeCompliment.mutate({ complimentId: item.id })
            }}
          />
        ))}
      </ul>
    </section>
  )
}
