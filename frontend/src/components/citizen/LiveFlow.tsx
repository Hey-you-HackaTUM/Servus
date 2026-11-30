import type { LiveQuestId } from '../../lib/challenges'
import { CoffeeFlow } from './CoffeeFlow'
import { ComplimentFlow } from './ComplimentFlow'
import { MemeFlow } from './MemeFlow'

/** The real flow of one of the three hackaTUM challenges: what people send or vote on goes to the backend. */
export function LiveFlow({ quest, uploads }: { quest: LiveQuestId; uploads: boolean }) {
  if (quest === 'hack-coffee') return <CoffeeFlow />
  if (quest === 'hack-kind') return <ComplimentFlow />
  return <MemeFlow uploads={uploads} />
}
