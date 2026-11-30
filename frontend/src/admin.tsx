// Entry of the admin app (admin.html). Only served inside the tailnet.
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { queryClient } from './api/queryClient'
import { DashboardPage } from './features/quests/components/DashboardPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <DashboardPage />
    </QueryClientProvider>
  </StrictMode>,
)
