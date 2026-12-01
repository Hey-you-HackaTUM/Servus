import { useState } from 'react'
import type { ModerationItem } from '../../../api/generated/model'
import { timeAgo } from '../../../shared/lib/format'
import { Icon } from '../../../shared/ui/Icon'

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

type Props = {
  item: ModerationItem
  now: number
  onDecide: (status: 'approved' | 'rejected', text?: string) => void
  onRecheck?: () => void
  onDelete: () => void
}

/** One submission: what it says, what the AI found, who decided, and the buttons to decide otherwise. */
export function ModerationCard({ item, now, onDecide, onRecheck, onDelete }: Props) {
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
