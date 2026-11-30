import { MECHANICS } from '../../../domain/quest'
import type { Mechanic } from '../../../domain/quest'
import { Icon } from '../../../lib/icons'

type Props = { value: Mechanic; onPick: (mechanic: Mechanic) => void }

/** The building blocks of the quest toolbox: what people do after scanning. */
export function MechanicPicker({ value, onPick }: Props) {
  return (
    <div className="field">
      <span>What do people do?</span>
      <div className="blocks">
        {(Object.keys(MECHANICS) as Mechanic[]).map((m) => (
          <button key={m} type="button" className={`block ${value === m ? 'is-active' : ''}`} aria-pressed={value === m} onClick={() => onPick(m)}>
            <span className="block-icon">
              <Icon name={MECHANICS[m].icon} size={16} strokeWidth={2.3} />
            </span>
            <strong>{MECHANICS[m].label}</strong>
            <small>{MECHANICS[m].blurb}</small>
          </button>
        ))}
      </div>
    </div>
  )
}
