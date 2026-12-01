import { useEffect } from 'react'
import { Link } from 'react-router'
import { useResolveSticker } from '../../../api/generated/stickers/stickers'
import { ChallengePage } from '../../challenges/components/ChallengePage'
import { START_PATH } from '../../challenges/lib/paths'
import { BRAND } from '../../../shared/lib/brand'
import { NO_CONNECTION } from '../../../shared/lib/messages'
import { CitizenShell } from '../../../shared/ui/CitizenShell'
import { Icon } from '../../../shared/ui/Icon'
import { countScan } from '../lib/countScan'
import '../../../styles/citizen.css'

/**
 * A scanned sticker: <address>/<code>. The backend says which challenge the code opens; the page counts
 * the scan and shows that challenge, under the address that is printed on the sticker.
 */
export function StickerPage({ code }: { code: string }) {
  const { data: sticker, error } = useResolveSticker(code)

  useEffect(() => {
    if (sticker) countScan(sticker.code)
  }, [sticker])

  if (sticker) return <ChallengePage slug={sticker.challengeSlug} place={sticker.label} />

  // 404: no such sticker, or it is paused. Anything else: the backend did not answer properly.
  const unknown = error !== null && error.status >= 400 && error.status < 500
  return (
    <CitizenShell>
      {unknown ? (
        <section className="c-card">
          <span className="c-pill">
            <Icon name="qr" size={12} strokeWidth={2.6} /> Sticker {code.toUpperCase()}
          </span>
          <h1 className="c-title">This sticker is taking a break</h1>
          <p className="c-lead">Maybe its challenge is over, or it moved. Look around: there are more {BRAND} stickers out there.</p>
          <Link className="c-btn" to={START_PATH}>
            See all challenges
          </Link>
        </section>
      ) : (
        <p className="c-loading">{error ? NO_CONNECTION : 'Loading…'}</p>
      )}
    </CitizenShell>
  )
}
