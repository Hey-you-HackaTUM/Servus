// Entry of the public pages (index.html): challenges, their screens and the scanned stickers.
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import { queryClient } from './api/queryClient'
import { PublicApp } from './app/PublicApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <PublicApp />
    </QueryClientProvider>
  </StrictMode>,
)
