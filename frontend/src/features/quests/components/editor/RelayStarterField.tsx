const STARTER_MAX = 140

type Props = { value: string; onChange: (starter: string) => void }

/** The note the first person finds at a relay quest, before anyone has left one. */
export function RelayStarterField({ value, onChange }: Props) {
  return (
    <label className="field">
      <span>
        First message <small>shown until someone leaves one</small>
      </span>
      <textarea
        value={value}
        rows={2}
        maxLength={STARTER_MAX}
        placeholder="e.g. Servus! I sat here with a coffee this morning. Your turn."
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
