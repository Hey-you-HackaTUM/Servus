import { IMAGE_SETS } from '../../../mocks/dashboardData'

type Props = { value: string; onPick: (imageSet: string) => void }

/** Which curated picture set a photo ranking shows. */
export function ImageSetField({ value, onPick }: Props) {
  return (
    <div className="field">
      <span>
        Pictures to rank <small>a set you provide, no uploads</small>
      </span>
      <div className="image-sets">
        {Object.entries(IMAGE_SETS).map(([id, set]) => (
          <button key={id} type="button" className={`image-set ${value === id ? 'is-active' : ''}`} aria-pressed={value === id} onClick={() => onPick(id)}>
            <strong>{set.label}</strong>
            <small>
              {set.items.length} pictures · {set.source}
            </small>
          </button>
        ))}
      </div>
    </div>
  )
}
