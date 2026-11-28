import { useEffect } from 'react'
import { timeAgo } from '../../lib/format'
import { Icon } from '../../lib/icons'
import type { Moment } from '../../mocks/dashboardData'
import { CATEGORY } from '../../mocks/dashboardData'

type Props = {
  items: Moment[]
  now: number
  onApprove: (id: string, text?: string) => void
  onReject: (id: string) => void
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
}

export function ReviewQueue({ items, now, onApprove, onReject }: Props) {
  const first = items[0]

  // Keyboard shortcuts for the first item: A = approve, E = approve with suggested edit, R = reject
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!first || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key.toLowerCase()
      if (key === 'a') onApprove(first.id)
      if (key === 'e' && first.suggestion) onApprove(first.id, first.suggestion)
      if (key === 'r') onReject(first.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [first, onApprove, onReject])

  return (
    <section className="review" aria-label="Moments waiting for review">
      <p className="sheet-note">Nothing goes on the public wall until a person approves it.</p>

      {items.length === 0 ? (
        <div className="empty">
          <span className="empty-icon">
            <Icon name="check" size={18} />
          </span>
          All caught up. New moments appear here.
        </div>
      ) : (
        <ul className="review-list">
          {items.map((m, index) => {
            const flagged = m.checks?.some((c) => !c.ok)
            return (
              <li key={m.id} className={`review-item ${flagged ? 'is-flagged' : ''}`}>
                <div className="review-meta">
                  <span className="cat-dot" style={{ background: CATEGORY[m.category].color }} />
                  {m.place} · {timeAgo(m.createdAt, now)}
                </div>
                {m.image && <img className="review-image" src={m.image} alt="Uploaded meme" />}
                <p className="review-text">{m.image && !m.text ? 'No title' : `“${m.text}”`}</p>

                <div className="checks">
                  {m.checks?.map((c) => (
                    <span key={c.label} className={`check ${c.ok ? 'check--ok' : 'check--flag'}`}>
                      <Icon name={c.ok ? 'check' : 'alert'} size={12} strokeWidth={2.4} />
                      {c.label}
                    </span>
                  ))}
                </div>

                {m.suggestion && (
                  <div className="suggestion">
                    <div className="suggestion-label">
                      <Icon name="sparkle" size={12} /> Suggested edit
                    </div>
                    <p>“{m.suggestion}”</p>
                  </div>
                )}

                <div className="review-actions">
                  {m.suggestion ? (
                    <button type="button" className="btn btn-primary btn-small" onClick={() => onApprove(m.id, m.suggestion)}>
                      Approve edit {index === 0 && <kbd>E</kbd>}
                    </button>
                  ) : (
                    <button type="button" className="btn btn-primary btn-small" onClick={() => onApprove(m.id)}>
                      Approve {index === 0 && <kbd>A</kbd>}
                    </button>
                  )}
                  {m.suggestion && (
                    <button type="button" className="btn btn-ghost btn-small" onClick={() => onApprove(m.id)}>
                      As is {index === 0 && <kbd>A</kbd>}
                    </button>
                  )}
                  <button type="button" className="btn btn-quiet btn-small" onClick={() => onReject(m.id)}>
                    Reject {index === 0 && <kbd>R</kbd>}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
