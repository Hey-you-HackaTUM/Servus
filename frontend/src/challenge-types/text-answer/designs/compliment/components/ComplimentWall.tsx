import type { TextAnswerResults } from '../../../../../api/generated/model'
import { formatFull } from '../../../../../shared/lib/format'
import { Headline } from '../../../../../shared/ui/Headline'
import { useArrivals } from '../../../hooks/useArrivals'
import { BUBBLES, WALL_H, WALL_W } from '../lib/wallLayout'
import { wallSlots } from '../lib/wallSlots'
import { SpeechBubble } from './SpeechBubble'
import '../compliment.css'

const FRESH_MS = 12_000 // how long a new compliment is marked

type Props = { title: string; instruction: string; results: TextAnswerResults }

/** A wall of speech bubbles around the headline; new compliments pop in. */
export function ComplimentWall({ title, instruction, results }: Props) {
  const placed = wallSlots(results.answers, BUBBLES.length)
  const fresh = useArrivals(results.answers.map((answer) => answer.id), FRESH_MS)

  return (
    <div className="cw" style={{ width: WALL_W, height: WALL_H }}>
      {/* every bubble is drawn; it stays empty until a compliment takes its place */}
      {BUBBLES.map((bubble, i) => {
        const answer = placed[i]
        // a new key when it gets its compliment, so it pops in
        return <SpeechBubble key={answer ? answer.id : `empty-${i}`} bubble={bubble} text={answer?.text} fresh={answer !== undefined && fresh.has(answer.id)} />
      })}

      <div className="cw-centre">
        {/* long titles get smaller letters, so the headline stays inside the room the bubbles leave */}
        <h1 style={{ fontSize: Math.min(116, 2300 / Math.max(title.length, 1)) }}>
          <Headline text={title} />
        </h1>
        {instruction && <p>{instruction}</p>}
        <span className="cw-count">
          <strong>{formatFull(results.total)}</strong> compliments so far · each one is checked before it shows up
        </span>
      </div>
    </div>
  )
}
