const MIN_M = 50
const MAX_M = 500
const STEP_M = 10

type Props = { radius: number; onChange: (radius: number) => void }

/** How far around the place stickers count for this quest. */
export function RadiusField({ radius, onChange }: Props) {
  return (
    <label className="range">
      <span>
        Stickers count within <strong>{radius} m</strong>
      </span>
      <input type="range" min={MIN_M} max={MAX_M} step={STEP_M} value={radius || MIN_M} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}
