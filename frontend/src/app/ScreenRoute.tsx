import '../styles/dashboard.css'
import { useMediaQuery } from '../shared/hooks/useMediaQuery'
import { PhoneOverview } from '../features/screen/components/PhoneOverview'
import { ScreenPage } from '../features/screen/components/ScreenPage'

// The big screen is a 1920×1080 stage: unreadable on a phone, so small or upright screens get a page.
const PHONE = '(max-width: 820px), (orientation: portrait)'

export default function ScreenRoute() {
  const phone = useMediaQuery(PHONE)
  return phone ? <PhoneOverview /> : <ScreenPage />
}
