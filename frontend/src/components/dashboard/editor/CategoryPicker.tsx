import { CATEGORY } from '../../../domain/quest'
import type { Category } from '../../../domain/quest'
import { Icon } from '../../../lib/icons'

type Props = { value: Category; onPick: (category: Category) => void }

/** The kind of quest. Kinds share one colour and are told apart by their icon. */
export function CategoryPicker({ value, onPick }: Props) {
  return (
    <div className="field">
      <span>Kind</span>
      <div className="kinds">
        {(Object.keys(CATEGORY) as Category[]).map((c) => (
          <button
            key={c}
            type="button"
            className={`kind ${value === c ? 'is-active' : ''}`}
            style={{ ['--c' as string]: CATEGORY[c].color }}
            aria-pressed={value === c}
            onClick={() => onPick(c)}
          >
            <span className="kind-icon" style={{ color: CATEGORY[c].glyph }}>
              <Icon name={c} size={14} strokeWidth={2.4} />
            </span>
            {CATEGORY[c].label}
          </button>
        ))}
      </div>
    </div>
  )
}
