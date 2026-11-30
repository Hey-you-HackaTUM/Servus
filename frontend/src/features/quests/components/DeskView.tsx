import type { Desk } from '../hooks/useDesk'
import type { DeskSimulation } from '../hooks/useDeskSimulation'
import { BACKEND_UNREACHABLE } from '../../../shared/lib/messages'
import type { OpenData } from '../lib/openData'
import { districtCompletions } from '../mocks/dashboardData'
import { DeskControls } from './DeskControls'
import { DeskEditor } from './DeskEditor'
import { ModerationPanel } from '../../moderation/components/ModerationPanel'
import { QuestMap } from './QuestMap'
import { QuestPanel } from './QuestPanel'
import { Sheet } from './Sheet'
import { Toast } from '../../../shared/ui/Toast'
import { TopBar } from './TopBar'

type Props = {
  desk: Desk
  live: DeskSimulation
  openData: OpenData
  reviewCount: number // submissions waiting for a person
  offline: boolean // the backend does not answer
  onDisplay: () => void
}

/** The working desk: the quest list or the editor on the left, the map with its controls on the right. */
export function DeskView({ desk, live, openData, reviewCount, offline, onDisplay }: Props) {
  const { draft, picking, layers, zones, hoveredId, reviewOpen, toast } = desk

  return (
    <div className="desk">
      <TopBar reviewCount={reviewCount} reviewOpen={reviewOpen} onReview={reviewOpen ? desk.closeReview : desk.openReview} onDisplay={onDisplay} />

      <aside className="panel">
        {draft ? (
          <DeskEditor desk={desk} draft={draft} quests={live.quests} />
        ) : (
          <QuestPanel
            quests={live.quests}
            hoveredId={hoveredId}
            onHover={desk.setHoveredId}
            onEdit={desk.editQuest}
            onToggle={desk.toggleStatus}
            onNew={desk.newQuest}
          />
        )}
      </aside>

      <main className={`mapzone ${reviewOpen ? 'has-sheet' : ''}`}>
        <QuestMap
          mode="desk"
          quests={desk.mapQuests}
          spots={live.spots}
          openData={openData}
          showOpenData={{ ratschbankerl: layers.ratschbankerl || picking, fountains: layers.fountains }}
          zones={zones}
          districtValues={districtCompletions}
          editingId={draft?.id ?? null}
          hoveredId={hoveredId}
          ripples={live.ripples}
          bubbles={live.bubbles}
          focus={desk.focus}
          picking={picking}
          onQuestHover={desk.setHoveredId}
          onQuestSelect={desk.selectOnMap}
          onPlace={desk.setPlace}
          onPick={desk.pickOnMap}
          onDrag={desk.dropPin}
        />
        <DeskControls zones={zones} onZones={desk.toggleZones} layers={layers} onToggleLayer={desk.toggleLayer} openData={openData} picking={picking} />

        {reviewOpen && (
          <Sheet title="Moderation" onClose={desk.closeReview}>
            <ModerationPanel now={live.now} />
          </Sheet>
        )}

        {offline && <Toast tone="alert">{BACKEND_UNREACHABLE}</Toast>}
        {toast && <Toast tone="status">{toast}</Toast>}
      </main>
    </div>
  )
}
