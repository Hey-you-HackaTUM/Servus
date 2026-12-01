import { completionShare } from '../../lib/quest'
import type { Quest } from '../../lib/quest'
import { formatFull } from '../../../../shared/lib/format'
import { Sparkline } from '../../../../shared/ui/Sparkline'

/** How the quest is doing: completions, the share of scans that ended in one, and the last hours. */
export function EditorStats({ quest }: { quest: Quest }) {
  return (
    <div className="editor-stats">
      <span>
        <strong>{formatFull(quest.completions)}</strong> done
      </span>
      <span>
        <strong>{Math.round(completionShare(quest) * 100)} %</strong> of {formatFull(quest.scans)} scans
      </span>
      <Sparkline values={quest.trend} width={84} height={26} />
    </div>
  )
}
