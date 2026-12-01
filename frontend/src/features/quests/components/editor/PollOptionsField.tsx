import { Icon } from '../../../../shared/ui/Icon'

const OPTION_MAX = 40
const MIN_OPTIONS = 2
const MAX_OPTIONS = 4

type Props = { options: string[]; onChange: (options: string[]) => void }

/** The answers of a poll: two to four, named A to D. */
export function PollOptionsField({ options, onChange }: Props) {
  return (
    <div className="field">
      <span>Answers</span>
      <div className="options">
        {options.map((option, i) => (
          <div key={i} className="option">
            <span className="option-key">{String.fromCharCode(65 + i)}</span>
            <input
              value={option}
              maxLength={OPTION_MAX}
              placeholder={`Answer ${String.fromCharCode(65 + i)}`}
              onChange={(e) => onChange(options.map((o, j) => (j === i ? e.target.value : o)))}
            />
            {options.length > MIN_OPTIONS && (
              <button type="button" className="icon-btn icon-btn--small" aria-label="Remove answer" onClick={() => onChange(options.filter((_, j) => j !== i))}>
                <Icon name="x" size={14} />
              </button>
            )}
          </div>
        ))}
        {options.length < MAX_OPTIONS && (
          <button type="button" className="link" onClick={() => onChange([...options, ''])}>
            <Icon name="plus" size={13} /> Add answer
          </button>
        )}
      </div>
    </div>
  )
}
