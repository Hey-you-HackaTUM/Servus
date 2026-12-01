// Entry of the quest desk (admin.html). Only the admin app serves the routes it needs.
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import { queryClient } from './api/queryClient'
import { DeskApp } from './app/DeskApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <DeskApp />
    </QueryClientProvider>
  </StrictMode>,
)
