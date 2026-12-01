import { useState } from 'react'
import { Link } from 'react-router'
import { useGetWaitingSubmissions } from '../../../api/generated/admin/admin'
import { useListChallenges } from '../../../api/generated/challenges/challenges'
import type { ChallengeResponseStatus } from '../../../api/generated/model'
import { POLL_MEDIUM_MS, POLL_SLOW_MS } from '../../../api/polling'
import { typeInfo } from '../../challenges/lib/challengeTypes'
import { BACKEND_UNREACHABLE } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import { ChallengeRow } from './ChallengeRow'

type Filter = 'ALL' | ChallengeResponseStatus

const FILTERS: Record<Filter, string> = { ALL: 'All', LIVE: 'Live', PAUSED: 'Paused' }

/** The core of the desk: every challenge, its state, and the way into it. */
export function ChallengeList() {
  const { data: challenges = [], isError } = useListChallenges({ query: { refetchInterval: POLL_MEDIUM_MS } })
  const { data: waiting = [] } = useGetWaitingSubmissions({ query: { refetchInterval: POLL_SLOW_MS } })
  const [filter, setFilter] = useState<Filter>('ALL')
  const [query, setQuery] = useState('')

  const wanted = query.trim().toLowerCase()
  const visible = challenges
    .filter((challenge) => filter === 'ALL' || challenge.status === filter)
    .filter((challenge) => `${challenge.title} ${challenge.slug} ${typeInfo(challenge.type).label}`.toLowerCase().includes(wanted))

  return (
    <div className="panel-inner">
      <header className="panel-head">
        <h2>
          Your <em>challenges</em>
        </h2>
        <Link className="btn btn-primary" to="/new">
          <Icon name="plus" size={16} /> New
        </Link>
      </header>

      <div className="search">
        <Icon name="search" size={15} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search challenges" aria-label="Search challenges" />
      </div>

      <div className="filters" role="tablist" aria-label="Filter by status">
        {(Object.keys(FILTERS) as Filter[]).map((id) => (
          <button key={id} type="button" role="tab" aria-selected={filter === id} className={filter === id ? 'is-active' : ''} onClick={() => setFilter(id)}>
            {FILTERS[id]} <span>{id === 'ALL' ? challenges.length : challenges.filter((challenge) => challenge.status === id).length}</span>
          </button>
        ))}
      </div>

      <ul className="quest-list">
        {visible.map((challenge) => (
          <ChallengeRow key={challenge.slug} challenge={challenge} waiting={waiting.find((entry) => entry.challengeSlug === challenge.slug)?.waiting ?? 0} />
        ))}
        {visible.length === 0 && <li className="list-empty">{isError ? BACKEND_UNREACHABLE : challenges.length === 0 ? 'No challenges yet.' : 'No challenges match.'}</li>}
      </ul>
    </div>
  )
}
