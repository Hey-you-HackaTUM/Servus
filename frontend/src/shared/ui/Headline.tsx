/** A heading with its last word in the accent colour, as every headline of the brand has one key word. */
export function Headline({ text }: { text: string }) {
  const words = text.trim().split(/\s+/)
  const last = words.pop()
  return (
    <>
      {words.join(' ')} <em>{last}</em>
    </>
  )
}
