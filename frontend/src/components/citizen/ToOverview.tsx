import { useEffect, useState } from 'react'
import type { Scene } from '../../lib/challenges'
import { overviewUrl } from '../../lib/overview'

const SECONDS = 5

/** After finishing a challenge: on to the overview, with a short moment to read the "thanks" first. */
export function ToOverview({ scene, sent, stayLabel, onStay }: { scene: Scene; sent?: boolean; stayLabel: string; onStay: () => void }) {
  const [left, setLeft] = useState(SECONDS)
  const url = overviewUrl(scene, sent)

  useEffect(() => {
    if (left <= 0) {
      window.location.assign(url)
      return
    }
    const timer = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(timer)
  }, [left, url])

  return (
    <>
      <a className="c-btn" href={url}>
        See the overview {left > 0 && `(${left})`}
      </a>
      <button type="button" className="c-btn c-btn--ghost" onClick={onStay}>
        {stayLabel}
      </button>
    </>
  )
}
