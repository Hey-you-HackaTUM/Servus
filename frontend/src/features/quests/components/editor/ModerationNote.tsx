import { MECHANICS } from '../../lib/quest'
import type { Mechanic } from '../../lib/quest'
import { Icon } from '../../../../shared/ui/Icon'

/** Tells staff whether answers to this building block pass moderation first. */
export function ModerationNote({ mechanic }: { mechanic: Mechanic }) {
  const { moderated, moderationNote } = MECHANICS[mechanic]

  return (
    <p className={`moderation ${moderated ? 'is-moderated' : ''}`}>
      <Icon name={moderated ? 'inbox' : 'check'} size={14} />
      {moderationNote}
    </p>
  )
}
