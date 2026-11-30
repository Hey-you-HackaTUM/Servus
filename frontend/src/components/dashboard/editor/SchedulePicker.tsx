import { SCHEDULES } from '../../../domain/quest'
import type { Schedule } from '../../../domain/quest'

type Props = { value: Schedule; onPick: (schedule: Schedule) => void }

/** When the quest can be done. */
export function SchedulePicker({ value, onPick }: Props) {
  return (
    <div className="field">
      <span>When</span>
      <div className="segmented segmented--full">
        {(Object.keys(SCHEDULES) as Schedule[]).map((s) => (
          <button key={s} type="button" className={value === s ? 'is-active' : ''} onClick={() => onPick(s)}>
            {SCHEDULES[s]}
          </button>
        ))}
      </div>
    </div>
  )
}
