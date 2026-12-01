import { useState } from 'react'
import { Done } from '../../../../shared/ui/Done'

/** Do it, tap "I did it!". Nothing is sent anywhere. */
export function CheckinFlow() {
  const [done, setDone] = useState(false)
  if (done)
    return (
      <Done title="Hey, you too!" joyPoint>
        You just made Munich a little friendlier.
      </Done>
    )
  return (
    <button type="button" className="c-btn" onClick={() => setDone(true)}>
      I did it!
    </button>
  )
}
