import type { LiveQuestId } from '../lib/challenges'
import { CoffeeFlow } from '../../coffee/components/CoffeeFlow'
import { ComplimentFlow } from '../../compliments/components/ComplimentFlow'
import { MemeFlow } from '../../memes/components/MemeFlow'

/** The real flow of one of the three hackaTUM challenges: what people send or vote on goes to the backend. */
export function LiveFlow({ quest, uploads }: { quest: LiveQuestId; uploads: boolean }) {
  if (quest === 'hack-coffee') return <CoffeeFlow />
  if (quest === 'hack-kind') return <ComplimentFlow />
  return <MemeFlow uploads={uploads} />
}
