import { MECHANICS } from '../../../domain/quest'
import { Icon } from '../../../lib/icons'
import { quests } from '../../../mocks/dashboardData'

const DEMO_QUESTS = ['stairway', 'valentin', 'servus-bench', 'eisbach', 'meme-week', 'beautiful-spot']

type Props = { current: string; onSwitch: (questId: string) => void }

/** Demo only: one button per building block, to try them all from one sticker. */
export function DemoSwitcher({ current, onSwitch }: Props) {
  return (
    <nav className="c-demo" aria-label="Demo: other quest types">
      <span>Demo · try another block</span>
      <div>
        {DEMO_QUESTS.map((id) => {
          const q = quests.find((x) => x.id === id)
          if (!q) return null
          return (
            <button key={id} type="button" className={current === id ? 'is-active' : ''} onClick={() => onSwitch(id)}>
              <Icon name={MECHANICS[q.mechanic].icon} size={12} strokeWidth={2.6} /> {MECHANICS[q.mechanic].label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
