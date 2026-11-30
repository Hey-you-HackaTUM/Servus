import type { Moment } from '../../domain/quest'
import type { DeskSimulation } from '../../hooks/useDeskSimulation'
import type { OpenData } from '../../lib/useOpenData'
import { districtCompletions } from '../../mocks/dashboardData'
import { Display } from './Display'
import { QuestMap } from './QuestMap'

type Props = {
  live: DeskSimulation
  openData: OpenData
  moments: Moment[]
  joinUrl: string
  onExit: () => void
}

/** The live display with its map: nothing on it can be clicked, it only shows what happens. */
export function DisplayView({ live, openData, moments, joinUrl, onExit }: Props) {
  return (
    <Display
      map={
        <QuestMap
          mode="display"
          quests={live.quests}
          spots={live.spots}
          openData={openData}
          showOpenData={{ ratschbankerl: false, fountains: false }}
          zones
          districtValues={districtCompletions}
          editingId={null}
          hoveredId={null}
          ripples={live.ripples}
          bubbles={live.bubbles}
          focus={null}
          picking={false}
          onQuestHover={() => {}}
          onQuestSelect={() => {}}
          onPlace={() => {}}
          onPick={() => {}}
          onDrag={() => {}}
        />
      }
      total={live.kpi.joyTotal}
      today={live.kpi.completionsToday}
      scans={live.kpi.scansToday}
      stairway={live.stairway}
      moments={moments}
      joinUrl={joinUrl}
      onExit={onExit}
    />
  )
}
