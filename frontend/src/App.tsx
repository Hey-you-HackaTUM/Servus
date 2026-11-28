import { useEffect, useState } from 'react'
import { getHealth } from './api/client'

function App() {
  const [backend, setBackend] = useState<'checking…' | 'connected' | 'unreachable'>('checking…')

  useEffect(() => {
    getHealth()
      .then(() => setBackend('connected'))
      .catch(() => setBackend('unreachable'))
  }, [])

  return (
    <main>
      <h1>Hey you</h1>
      <p>Munich's biggest game of "Hey, you too?"</p>
      <p>Backend: {backend}</p>
    </main>
  )
}

export default App
