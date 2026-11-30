import type { Quest } from '../../../domain/quest'

type Goal = Quest['goal']

const NEW_GOAL = { label: 'Our goal for Munich', target: 1000, unit: 'quests' }

type Props = { goal: Goal; onChange: (goal: Goal) => void }

/** A goal the whole city works towards with this quest: its name, target and unit. */
export function GoalField({ goal, onChange }: Props) {
  return (
    <div className="field">
      <label className="switch">
        <input type="checkbox" checked={goal !== null} onChange={(e) => onChange(e.target.checked ? { ...NEW_GOAL } : null)} />
        <span className="switch-track" />
        <span>
          Count towards a shared goal <small>Everyone sees the city progress, never a ranking</small>
        </span>
      </label>
      {goal && (
        <div className="goal-fields">
          <input value={goal.label} onChange={(e) => onChange({ ...goal, label: e.target.value })} aria-label="Goal name" />
          <input type="number" min={1} value={goal.target} onChange={(e) => onChange({ ...goal, target: Number(e.target.value) })} aria-label="Goal target" />
          <input value={goal.unit} onChange={(e) => onChange({ ...goal, unit: e.target.value })} aria-label="Goal unit" />
        </div>
      )}
    </div>
  )
}
