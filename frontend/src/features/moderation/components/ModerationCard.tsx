import { useState } from 'react'
import { decideSubmissionBodyTextMax } from '../../../api/generated/admin/admin.zod'
import type { AiAdviceResponseCategory, AiAdviceResponseDecision, HistoryEntryResponseBy, ModerationItemResponse } from '../../../api/generated/model'
import { DeskPicture } from '../../identity/components/DeskPicture'
import { timeAgo } from '../../../shared/lib/format'
import { Icon } from '../../../shared/ui/Icon'

const CATEGORY_LABEL: Record<AiAdviceResponseCategory, string> = {
  NONE: 'Positive',
  INSULT: 'Insult',
  HATE: 'Hate',
  HARASSMENT: 'Harassment',
  THREAT: 'Threat',
  SEXUAL: 'Sexual',
  VIOLENCE: 'Violence',
  PERSONAL_DATA: 'Personal data',
  NEGATIVE: 'Not positive',
  SPAM: 'Spam or ads',
  MANIPULATION: 'Tries to trick the check',
  OFF_TOPIC: 'Off topic',
  OTHER: 'Unclear',
  UNAVAILABLE: 'No AI result',
}
const VERDICT: Record<AiAdviceResponseDecision, string> = { APPROVE: 'AI: fine', REJECT: 'AI: not OK', UNSURE: 'AI: unsure' }
const ACTOR: Record<HistoryEntryResponseBy, string> = { AI: 'AI', TEAM: 'Team', VISITOR: 'Visitor' }
const WHEN: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }

type Props = {
  item: ModerationItemResponse
  now: number
  onDecide: (status: 'APPROVED' | 'REJECTED', text?: string) => void
  onRecheck?: () => void // left out while no AI can be asked
  onDelete: () => void
}

/** One submission: what it says, what the AI found, who decided, and the buttons to decide otherwise. */
export function ModerationCard({ item, now, onDecide, onRecheck, onDelete }: Props) {
  const [text, setText] = useState<string | null>(null) // only set while editing
  const { ai, status } = item
  const flagged = ai && ai.decision !== 'APPROVE'
  // the person of the team where the server knows who it was, otherwise the kind: AI, Team, Visitor
  const decidedBy = item.decidedBy ? (item.decidedByName ?? ACTOR[item.decidedBy]) : null

  return (
    <li className={`review-item ${flagged && status === 'PENDING' ? 'is-flagged' : ''}`}>
      <div className="review-meta">
        {timeAgo(Date.parse(item.createdAt), now)}
        {status !== 'PENDING' && decidedBy && (
          <>
            {' '}
            · {status.toLowerCase()} by {decidedBy}
          </>
        )}
      </div>
      {item.image && <DeskPicture className="review-image" src={item.image} alt="The submitted picture" />}
      {text !== null ? (
        <textarea className="mod-edit" value={text} maxLength={decideSubmissionBodyTextMax} rows={3} aria-label="Corrected text" onChange={(event) => setText(event.target.value)} />
      ) : (
        item.text && <p className="review-text">“{item.text}”</p>
      )}

      {item.checking ? (
        <p className="mod-verdict">AI check running…</p>
      ) : (
        ai && (
          <p className={`mod-verdict is-${ai.decision.toLowerCase()}`}>
            <strong>
              <Icon name={ai.decision === 'APPROVE' ? 'check' : 'alert'} size={13} strokeWidth={2.4} /> {VERDICT[ai.decision]} · {CATEGORY_LABEL[ai.category]}
            </strong>
            {ai.reason}
          </p>
        )
      )}

      <div className="review-actions">
        {status !== 'APPROVED' && (
          <button
            type="button"
            className="btn btn-primary btn-small"
            onClick={() => {
              onDecide('APPROVED', text?.trim() || undefined)
              setText(null)
            }}
          >
            {text !== null ? 'Approve edit' : status === 'REJECTED' ? 'Approve anyway' : 'Approve'}
          </button>
        )}
        {status !== 'REJECTED' && (
          <button type="button" className="btn btn-ghost btn-small" onClick={() => onDecide('REJECTED')}>
            {status === 'APPROVED' ? 'Take down' : 'Reject'}
          </button>
        )}
        {/* a text can be corrected before it is approved; a picture cannot */}
        {item.image === null && status !== 'APPROVED' && (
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
              {new Date(entry.at).toLocaleString('en-GB', WHEN)} · <b>{entry.name ?? ACTOR[entry.by]}</b> {entry.action}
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
