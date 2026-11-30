import type { Quest } from '../lib/quest'
import type { Desk } from '../hooks/useDesk'
import { isChallenge } from '../../challenges/lib/challenges'
import { openCitizenView } from '../lib/preview'
import { ChallengeStatus } from '../../challenges/components/ChallengeStatus'
import { MemeSettings } from '../../memes/components/MemeSettings'
import { QuestEditor } from './QuestEditor'

type Props = {
  desk: Desk
  draft: Quest
  quests: Quest[] // the stored quests: a challenge shows its live numbers from there
}

/** The editor for the quest that is open. The three challenges get their real numbers and settings on top. */
export function DeskEditor({ desk, draft, quests }: Props) {
  return (
    <QuestEditor
      draft={draft}
      isNew={desk.isNew}
      dirty={desk.dirty}
      picking={desk.picking}
      onChange={desk.patch}
      onStartPick={desk.startPicking}
      onAtPlace={desk.setAtPlace}
      onAnywhere={desk.setAnywhere}
      onBack={desk.closeEditor}
      onSave={desk.save}
      onToggleStatus={() => desk.toggleStatus(draft.id)}
      onPreview={() => openCitizenView(draft)}
      onSetPlace={desk.setPlace}
      memes={draft.id === 'hack-memes' ? <MemeSettings /> : undefined}
      status={
        isChallenge(draft.id) ? (
          <ChallengeStatus
            questId={draft.id}
            done={quests.find((q) => q.id === draft.id)?.completions ?? 0}
            scans={quests.find((q) => q.id === draft.id)?.scans ?? 0}
            onReview={desk.openReview}
          />
        ) : undefined
      }
    />
  )
}
