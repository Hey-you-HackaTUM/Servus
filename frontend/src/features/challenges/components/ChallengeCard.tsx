import type { ReactNode } from 'react'
import type { ChallengeResponse } from '../../../api/generated/model'
import type { IconName } from '../../../shared/lib/iconPaths'
import { Icon } from '../../../shared/ui/Icon'
import { typeInfo } from '../lib/challengeTypes'

type Props = {
  challenge: ChallengeResponse
  pill?: { label: string; icon: IconName } // the small label on top; the type's own unless the design names it
  instructionLast?: boolean // for challenges where people should see the choice first and the explanation after
  children: ReactNode // what people do; hidden while the challenge is paused
}

/** The card of a challenge on the phone: what it is, what to do, and the design's part below. */
export function ChallengeCard({ challenge, pill = typeInfo(challenge.type), instructionLast = false, children }: Props) {
  const paused = challenge.status === 'PAUSED'
  return (
    <section className="c-card">
      <span className="c-pill">
        <Icon name={pill.icon} size={12} strokeWidth={2.6} /> {pill.label}
      </span>
      <h1 className="c-title">{challenge.title}</h1>
      {challenge.instruction && !instructionLast && <p className="c-lead">{challenge.instruction}</p>}
      {paused ? <p className="c-lead">This challenge is taking a break. Back soon!</p> : children}
      {challenge.instruction && instructionLast && <p className="c-lead c-lead--after">{challenge.instruction}</p>}
    </section>
  )
}
