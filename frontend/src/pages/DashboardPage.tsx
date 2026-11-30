import { Display } from '../components/dashboard/Display'
import { DeskControls, Sheet, TopBar } from '../components/dashboard/Overlay'
import { QuestEditor } from '../components/dashboard/QuestEditor'
import { QuestMap } from '../components/dashboard/QuestMap'
import { QuestPanel } from '../components/dashboard/QuestPanel'
import { Toast } from '../components/dashboard/Toast'
import { ModerationPanel } from '../components/dashboard/ModerationPanel'
import { ChallengeStatus } from '../components/dashboard/ChallengeStatus'
import { MemeSettings } from '../components/dashboard/MemeSettings'
import { useChallenges } from '../hooks/useChallenges'
import { useDesk } from '../hooks/useDesk'
import { useDeskMode } from '../hooks/useDeskMode'
import { useDeskSimulation } from '../hooks/useDeskSimulation'
import { isChallenge } from '../lib/challenges'
import { BACKEND_UNREACHABLE } from '../lib/messages'
import { openCitizenView } from '../lib/preview'
import { useOpenData } from '../lib/useOpenData'
import { districtCompletions } from '../mocks/dashboardData'
import './dashboard.css'

export function DashboardPage() {
  const openData = useOpenData()
  const challenges = useChallenges()
  const { moments } = challenges
  const { mode, showDisplay, showDesk } = useDeskMode()
  const { quests, setQuests, spots, kpi, stairway, ripples, bubbles, now } = useDeskSimulation({
    withLiveData: challenges.withLiveData,
    moments,
    showMoments: mode === 'display',
  })
  const desk = useDesk({ quests, setQuests, challenges, openData })
  const { draft, picking, layers, zones, hoveredId, reviewOpen, toast } = desk

  if (mode === 'display') {
    return (
      <Display
        map={
          <QuestMap
            mode="display"
            quests={quests}
            spots={spots}
            openData={openData}
            showOpenData={{ ratschbankerl: false, fountains: false }}
            zones
            districtValues={districtCompletions}
            editingId={null}
            hoveredId={null}
            ripples={ripples}
            bubbles={bubbles}
            focus={null}
            picking={false}
            onQuestHover={() => {}}
            onQuestSelect={() => {}}
            onPlace={() => {}}
            onPick={() => {}}
            onDrag={() => {}}
          />
        }
        total={kpi.joyTotal}
        today={kpi.completionsToday}
        scans={kpi.scansToday}
        stairway={stairway}
        moments={moments}
        joinUrl={challenges.joinUrl}
        onExit={showDesk}
      />
    )
  }

  return (
    <div className="desk">
      <TopBar
        reviewCount={challenges.reviewCount}
        reviewOpen={reviewOpen}
        onReview={reviewOpen ? desk.closeReview : desk.openReview}
        onDisplay={showDisplay}
      />

      <aside className="panel">
        {draft ? (
          <QuestEditor
            draft={draft}
            isNew={desk.isNew}
            dirty={desk.dirty}
            picking={picking}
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
        ) : (
          <QuestPanel
            quests={quests}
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
          spots={spots}
          openData={openData}
          showOpenData={{ ratschbankerl: layers.ratschbankerl || picking, fountains: layers.fountains }}
          zones={zones}
          districtValues={districtCompletions}
          editingId={draft?.id ?? null}
          hoveredId={hoveredId}
          ripples={ripples}
          bubbles={bubbles}
          focus={desk.focus}
          picking={picking}
          onQuestHover={desk.setHoveredId}
          onQuestSelect={desk.selectOnMap}
          onPlace={desk.setPlace}
          onPick={desk.pickOnMap}
          onDrag={desk.dropPin}
        />
        <DeskControls
          zones={zones}
          onZones={desk.toggleZones}
          layers={layers}
          onToggleLayer={desk.toggleLayer}
          openData={openData}
          picking={picking}
        />

        {reviewOpen && (
          <Sheet title="Moderation" onClose={desk.closeReview}>
            <ModerationPanel now={now} />
          </Sheet>
        )}

        {challenges.offline && <Toast tone="alert">{BACKEND_UNREACHABLE}</Toast>}
        {toast && <Toast tone="status">{toast}</Toast>}
      </main>
    </div>
  )
}
