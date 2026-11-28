// Entry of the admin app (admin.html). Only served inside the tailnet.
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { DashboardPage } from './pages/DashboardPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DashboardPage />
  </StrictMode>,
)
