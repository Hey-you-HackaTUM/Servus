import type { ComponentProps, ReactNode } from 'react'
import type { ChallengeResponse } from '../../../api/generated/model'
import { ChallengeQr } from '../../challenges/components/ChallengeQr'
import { Brand } from '../../../shared/ui/Brand'
import { Stage } from './Stage'

type Props = {
  challenge: Pick<ChallengeResponse, 'slug' | 'title' | 'status'>
  look?: ComponentProps<typeof Stage>['look']
  join?: string // the call next to the QR code; a design that knows a better one than "Join in" says it
  children: ReactNode // the design's scene
}

/**
 * The frame every challenge has on the big screen: the brand, whether it is live, and the QR code that
 * opens its page, large enough to scan from a few steps away. The design draws the scene below.
 */
export function ScreenFrame({ challenge, look = 'white', join = 'Join in', children }: Props) {
  const paused = challenge.status === 'PAUSED'
  return (
    <Stage look={look}>
      <header className="sc-head">
        <div className="sc-brand">
          <Brand height={64} tone={look === 'yellow' ? 'ink' : 'yellow'} />
          <span className={`sc-live-tag ${paused ? 'is-paused' : ''}`}>
            <i /> {paused ? 'taking a break' : 'live'}
          </span>
        </div>

        <div className="sc-join">
          <ChallengeQr className="sc-qr" slug={challenge.slug} title={challenge.title} />
          <div>
            <strong>{join}</strong>
            <span>Scan with your phone</span>
          </div>
        </div>
      </header>

      <main className="sc-body">{children}</main>
    </Stage>
  )
}
