const QUESTION_MAX = 80

type Props = { label: string; placeholder: string; value: string; onChange: (question: string) => void }

/** The question a block asks (for a meme battle: the theme of the round). */
export function QuestionField({ label, placeholder, value, onChange }: Props) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} maxLength={QUESTION_MAX} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}
