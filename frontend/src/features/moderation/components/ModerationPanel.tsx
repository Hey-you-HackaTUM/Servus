import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDecideSubmission, useGetModeration, useRecheckSubmission } from '../../../api/generated/admin/admin'
import type { ModerationItemResponse } from '../../../api/generated/model'
import { ApiError, DESK_HEADERS } from '../../../api/http'
import { POLL_FAST_MS } from '../../../api/polling'
import { useNow } from '../../../shared/hooks/useNow'
import { BACKEND_UNREACHABLE, TRY_AGAIN } from '../../../shared/lib/messages'
import { needsPerson } from '../lib/needsPerson'
import { ModerationCard } from './ModerationCard'
import { RulesEditor } from './RulesEditor'

type Tab = 'open' | 'approved' | 'rejected'

const CLOCK_MS = 30_000 // how often "5 min ago" is looked at again

type Props = {
  slug: string
  onDelete: (id: number) => Promise<void> // how a submission of this challenge is deleted for good
}

/** Everything submitted to a challenge, what the AI said about it and who decided. The team can step in at any time. */
export function ModerationPanel({ slug, onDelete }: Props) {
  const client = useQueryClient()
  const { data, isError } = useGetModeration(slug, { query: { refetchInterval: POLL_FAST_MS } })
  const now = useNow(CLOCK_MS)
  const [tab, setTab] = useState<Tab>('open')
  const [failure, setFailure] = useState<string | null>(null)
  const refresh = () => client.invalidateQueries()
  const failed = (error: unknown) => setFailure(error instanceof ApiError && error.detail ? error.detail : TRY_AGAIN)
  const handlers = { mutation: { onSuccess: () => setFailure(null), onError: failed, onSettled: refresh } }
  const decide = useDecideSubmission(handlers)
  const recheck = useRecheckSubmission({ ...handlers, request: { headers: DESK_HEADERS } })

  if (!data) return <p className="sheet-note">{isError ? `${BACKEND_UNREACHABLE}.` : 'Loading…'}</p>

  const lists: Record<Tab, ModerationItemResponse[]> = {
    // what the AI is still looking at comes last, the longest waiting first
    open: data.items.filter((item) => item.status === 'PENDING').sort((a, b) => Number(a.checking) - Number(b.checking) || a.createdAt.localeCompare(b.createdAt)),
    approved: data.items.filter((item) => item.status === 'APPROVED'),
    rejected: data.items.filter((item) => item.status === 'REJECTED'),
  }
  const canAsk = data.ai.enabled && data.rules.mode !== 'MANUAL'

  return (
    <section className="mod" aria-label="Review of submissions">
      <RulesEditor slug={slug} rules={data.rules} ai={data.ai} />

      <div className="tabs" role="tablist">
        {(
          [
            ['open', 'Needs you', data.items.filter(needsPerson).length],
            ['approved', 'Approved', lists.approved.length],
            ['rejected', 'Rejected', lists.rejected.length],
          ] as const
        ).map(([id, label, count]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
            {label} <span>{count}</span>
          </button>
        ))}
      </div>

      {failure && (
        <p className="form-error" role="alert">
          {failure}
        </p>
      )}
      {lists[tab].length === 0 && <p className="sheet-note">{tab === 'open' ? 'All caught up. New submissions appear here.' : 'Nothing here yet.'}</p>}
      <ul className="review-list">
        {lists[tab].map((item) => (
          <ModerationCard
            key={`${item.kind}-${item.id}`}
            item={item}
            now={now}
            onDecide={(status, text) => decide.mutate({ kind: item.kind, id: item.id, data: { status, text } })}
            onRecheck={canAsk ? () => recheck.mutate({ kind: item.kind, id: item.id }) : undefined}
            onDelete={() => {
              if (!window.confirm('Delete for good? The entry and its history are removed.')) return
              onDelete(item.id)
                .then(() => setFailure(null), failed)
                .finally(refresh)
            }}
          />
        ))}
      </ul>
    </section>
  )
}
