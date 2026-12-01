import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { screenPath } from '../lib/paths'

const SECONDS = 5

type Props = {
  slug: string
  sent?: boolean // something was sent that is reviewed before it shows up
  stayLabel: string
  onStay: () => void
}

/** After taking part: on to the results, with a short moment to read the "thanks" first. */
export function ToResults({ slug, sent, stayLabel, onStay }: Props) {
  const navigate = useNavigate()
  const [left, setLeft] = useState(SECONDS)
  const path = screenPath(slug, sent)

  useEffect(() => {
    if (left <= 0) {
      navigate(path)
      return
    }
    const timer = setTimeout(() => setLeft((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [left, path, navigate])

  return (
    <>
      <Link className="c-btn" to={path}>
        See the results {left > 0 && `(${left})`}
      </Link>
      <button type="button" className="c-btn c-btn--ghost" onClick={onStay}>
        {stayLabel}
      </button>
    </>
  )
}
