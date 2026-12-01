import { NavLink } from 'react-router'
import { useGetModeration } from '../../../api/generated/admin/admin'
import type { ChallengeResponse } from '../../../api/generated/model'
import { POLL_SLOW_MS } from '../../../api/polling'
import { typeInfo } from '../../challenges/lib/challengeTypes'
import { DEFAULT_DESIGN } from '../../challenges/lib/designFiles'
import { needsPerson } from '../../moderation/lib/needsPerson'
import { Icon } from '../../../shared/ui/Icon'
import { DESK_TYPES } from '../lib/deskTypes'
import { LiveSwitch } from './LiveSwitch'

/** One challenge in the desk's list: what it is, whether submissions wait for the team, and its live switch. */
export function ChallengeRow({ challenge }: { challenge: ChallengeResponse }) {
  const type = typeInfo(challenge.type)
  const reviewed = DESK_TYPES[challenge.type]?.deleteSubmission !== undefined
  const waiting = useGetModeration(challenge.slug, {
    query: { enabled: reviewed, refetchInterval: POLL_SLOW_MS, select: (overview) => overview.items.filter(needsPerson).length },
  })

  return (
    <li className="quest-row">
      <NavLink className="quest-open" to={`/challenges/${challenge.slug}`}>
        <span className={`row-icon ${challenge.status === 'LIVE' ? '' : 'is-off'}`}>
          <Icon name={type.icon} size={17} strokeWidth={2.3} />
        </span>
        <span className="quest-text">
          <strong>{challenge.title}</strong>
          <span>
            {type.label}
            {challenge.design !== DEFAULT_DESIGN && ` · ${challenge.design} design`}
          </span>
        </span>
        {waiting.data !== undefined && waiting.data > 0 && (
          <span className="pill-count" title={`${waiting.data} submissions wait for a decision`}>
            {waiting.data}
          </span>
        )}
      </NavLink>
      <LiveSwitch challenge={challenge} />
    </li>
  )
}
