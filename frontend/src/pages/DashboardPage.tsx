import { DeskView } from '../components/dashboard/DeskView'
import { DisplayView } from '../components/dashboard/DisplayView'
import { useChallenges } from '../hooks/useChallenges'
import { useDesk } from '../hooks/useDesk'
import { useDeskMode } from '../hooks/useDeskMode'
import { useDeskSimulation } from '../hooks/useDeskSimulation'
import { useOpenData } from '../hooks/useOpenData'
import './dashboard.css'

/** The quest desk of the city: the working tool for staff, or the full-screen live display. */
export function DashboardPage() {
  const openData = useOpenData()
  const challenges = useChallenges()
  const { mode, showDisplay, showDesk } = useDeskMode()
  const live = useDeskSimulation({ withLiveData: challenges.withLiveData, moments: challenges.moments, showMoments: mode === 'display' })
  const desk = useDesk({ quests: live.quests, setQuests: live.setQuests, challenges, openData })

  if (mode === 'display') {
    return <DisplayView live={live} openData={openData} moments={challenges.moments} joinUrl={challenges.joinUrl} onExit={showDesk} />
  }
  return <DeskView desk={desk} live={live} openData={openData} reviewCount={challenges.reviewCount} offline={challenges.offline} onDisplay={showDisplay} />
}
