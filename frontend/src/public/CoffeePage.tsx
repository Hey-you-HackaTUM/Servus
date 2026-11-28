import { useState } from 'react'
import { addCup, ApiError, getState } from '../api/client'
import type { CupSize } from '../api/client'
import { usePolling } from '../hooks/usePolling'
import { CoffeeCounterCard } from './CoffeeCounterCard'
import { Shell } from './Shell'

const SIZES: { size: CupSize; label: string; ml: number }[] = [
  { size: 'espresso', label: 'Espresso', ml: 40 },
  { size: 'cup', label: 'Cup', ml: 200 },
  { size: 'mug', label: 'Big mug', ml: 350 },
]
const COOLDOWN_MS = 5000

export function CoffeePage() {
  const { data, offline, refresh } = usePolling(getState)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const drink = async (size: CupSize, ml: number) => {
    setBusy(true)
    try {
      await addCup(size)
      setMessage(`+${ml} ml. Enjoy your coffee!`)
      await refresh()
    } catch (err) {
      setMessage(err instanceof ApiError && err.status === 429 ? 'So much coffee! Try again in a minute.' : 'That didn’t work. Please try again.')
    }
    // a short pause against accidental double taps
    setTimeout(() => setBusy(false), COOLDOWN_MS)
  }

  return (
    <Shell slug="coffee" paused={data?.coffee.paused} offline={offline}>
      <div className="sizes">
        {SIZES.map(({ size, label, ml }) => (
          <button key={size} type="button" className="button button--blue" disabled={busy} onClick={() => drink(size, ml)}>
            {label}
            <small>{ml} ml</small>
          </button>
        ))}
      </div>
      <p className="notice-quiet" role="status">
        {message}
      </p>
      {data && <CoffeeCounterCard coffee={data.coffee} />}
    </Shell>
  )
}
