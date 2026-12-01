import { CHALLENGE_TYPES } from '../../challenges/lib/challengeTypes'
import { Icon } from '../../../shared/ui/Icon'

type Props = { value: string; onPick: (type: string) => void }

/** The challenge types to choose from: what people do after scanning. */
export function TypePicker({ value, onPick }: Props) {
  return (
    <div className="field">
      <span>What do people do?</span>
      <div className="blocks">
        {Object.entries(CHALLENGE_TYPES).map(([type, info]) => (
          <button key={type} type="button" className={`block ${value === type ? 'is-active' : ''}`} aria-pressed={value === type} onClick={() => onPick(type)}>
            <span className="block-icon">
              <Icon name={info.icon} size={16} strokeWidth={2.3} />
            </span>
            <strong>{info.label}</strong>
            <small>{info.blurb}</small>
          </button>
        ))}
      </div>
    </div>
  )
}
