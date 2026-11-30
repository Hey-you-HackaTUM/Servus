import '../pages/dashboard.css'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { PhoneOverview } from '../pages/PhoneOverview'
import { ScreenPage } from '../pages/ScreenPage'

// The big screen is a 1920×1080 stage: unreadable on a phone, so small or upright screens get a page.
const PHONE = '(max-width: 820px), (orientation: portrait)'

export default function ScreenRoute() {
  const phone = useMediaQuery(PHONE)
  return phone ? <PhoneOverview /> : <ScreenPage />
}
