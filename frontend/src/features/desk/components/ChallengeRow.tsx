import { NavLink } from 'react-router'
import type { ChallengeResponse } from '../../../api/generated/model'
import { typeInfo } from '../../challenges/lib/challengeTypes'
import { DEFAULT_DESIGN } from '../../challenges/lib/designFiles'
import { Icon } from '../../../shared/ui/Icon'
import { LiveSwitch } from './LiveSwitch'

type Props = {
  challenge: ChallengeResponse
  waiting: number // submissions that wait for the team's decision
}

/** One challenge in the desk's list: what it is, whether submissions wait for the team, and its live switch. */
export function ChallengeRow({ challenge, waiting }: Props) {
  const type = typeInfo(challenge.type)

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
        {waiting > 0 && (
          <span className="pill-count" title={`${waiting} submissions wait for a decision`}>
            {waiting}
          </span>
        )}
      </NavLink>
      <LiveSwitch challenge={challenge} />
    </li>
  )
}
