import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  useDecideItem,
  useDeleteCompliment,
  useDeleteMeme,
  useGetModeration,
  useRecheckItem,
  useUpdateModerationSettings,
} from '../../api/generated/admin/admin'
import type { ModerationItem } from '../../api/generated/model'
import { DESK_HEADERS } from '../../api/http'
import { POLL_FAST_MS } from '../../api/polling'
import { timeAgo } from '../../lib/format'
import { Icon } from '../../lib/icons'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../lib/messages'
import { needsPerson } from '../../lib/moderation'

type Tab = 'open' | 'approved' | 'rejected'

const CATEGORY_LABEL: Record<string, string> = {
  none: 'Positive',
  insult: 'Insult',
  hate: 'Hate',
  harassment: 'Harassment',
  threat: 'Threat',
  sexual: 'Sexual',
  violence: 'Violence',
  personal_data: 'Personal data',
  negative: 'Not positive',
  spam: 'Spam or ads',
  manipulation: 'Tries to trick the check',
  other: 'Unclear',
  unavailable: 'No AI result',
}
const VERDICT = { approve: 'AI: fine', reject: 'AI: not OK', unsure: 'AI: unsure' }
const ACTOR = { ai: 'AI', team: 'Team', visitor: 'Visitor' }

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
          <Card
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

type CardProps = {
  item: ModerationItem
  now: number
  onDecide: (status: 'approved' | 'rejected', text?: string) => void
  onRecheck?: () => void
  onDelete: () => void
}

function Card({ item, now, onDecide, onRecheck, onDelete }: CardProps) {
  const [text, setText] = useState<string | null>(null) // only set while editing
  const { ai, status } = item
  const flagged = ai && ai.decision !== 'approve'
  const decidedBy = item.decided_by ? ACTOR[item.decided_by] : item.history[0]?.by === 'team' ? 'Team' : null

  return (
    <li className={`review-item ${flagged && status === 'pending' ? 'is-flagged' : ''}`}>
      <div className="review-meta">
        {item.kind === 'meme' ? 'Meme' : 'Compliment'} · {timeAgo(item.created_at, now)}
        {status !== 'pending' && decidedBy && (
          <>
            {' '}
            · {status} by {decidedBy}
          </>
        )}
      </div>
      {item.image && (
        <a href={item.image} target="_blank" rel="noreferrer">
          <img className="review-image" src={item.image} alt="Uploaded meme" />
        </a>
      )}
      {text === null ? (
        <p className="review-text">{item.text ? `“${item.text}”` : 'No title'}</p>
      ) : (
        <textarea className="mod-edit" value={text} maxLength={160} rows={3} aria-label="Corrected text" onChange={(e) => setText(e.target.value)} />
      )}

      {item.checking ? (
        <p className="mod-verdict">AI check running…</p>
      ) : (
        ai && (
          <p className={`mod-verdict is-${ai.decision}`}>
            <strong>
              <Icon name={ai.decision === 'approve' ? 'check' : 'alert'} size={13} strokeWidth={2.4} /> {VERDICT[ai.decision]} ·{' '}
              {CATEGORY_LABEL[ai.category]}
            </strong>
            {ai.reason}
          </p>
        )
      )}

      <div className="review-actions">
        {status !== 'approved' && (
          <button
            type="button"
            className="btn btn-primary btn-small"
            onClick={() => {
              onDecide('approved', text?.trim() || undefined)
              setText(null)
            }}
          >
            {text !== null ? 'Approve edit' : status === 'rejected' ? 'Approve anyway' : 'Approve'}
          </button>
        )}
        {status !== 'rejected' && (
          <button type="button" className="btn btn-ghost btn-small" onClick={() => onDecide('rejected')}>
            {status === 'approved' ? 'Take down' : 'Reject'}
          </button>
        )}
        {item.kind === 'compliment' && status !== 'approved' && (
          <button type="button" className="btn btn-quiet btn-small" onClick={() => setText(text === null ? item.text : null)}>
            {text === null ? 'Edit' : 'Cancel edit'}
          </button>
        )}
      </div>

      <details className="mod-history">
        <summary>History</summary>
        <ol>
          {item.history.map((entry, i) => (
            <li key={i}>
              {new Date(entry.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · <b>{ACTOR[entry.by]}</b> {entry.action}
              {entry.note && <small>{entry.note}</small>}
            </li>
          ))}
        </ol>
        {ai && <small>Checked by {ai.model}</small>}
        <div className="review-actions">
          {onRecheck && !item.checking && (
            <button type="button" className="btn btn-quiet btn-small" onClick={onRecheck}>
              Ask the AI again
            </button>
          )}
          <button type="button" className="btn btn-quiet btn-small" onClick={onDelete}>
            Delete for good
          </button>
        </div>
      </details>
    </li>
  )
}
