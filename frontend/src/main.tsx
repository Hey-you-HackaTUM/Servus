// Entry of the public pages (index.html): stickers, event screen, wall and challenges.
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './public/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
