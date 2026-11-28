import { useEffect, useState } from 'react'
import '../pages/dashboard.css'
import { PhoneOverview } from '../pages/PhoneOverview'
import { ScreenPage } from '../pages/ScreenPage'

// The big screen is a 1920×1080 stage: unreadable on a phone, so small or upright screens get a page.
const PHONE = '(max-width: 820px), (orientation: portrait)'

export default function ScreenRoute() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  useEffect(() => {
    const query = window.matchMedia(PHONE)
    const update = () => setPhone(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return phone ? <PhoneOverview /> : <ScreenPage />
}
