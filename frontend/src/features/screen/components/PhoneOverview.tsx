import { useState } from 'react'
import { PhoneCoffee } from '../../coffee/components/PhoneCoffee'
import { PhoneCompliments } from '../../compliments/components/PhoneCompliments'
import { PhoneMemes } from '../../memes/components/PhoneMemes'
import { CHALLENGE_LIST } from '../../challenges/lib/challenges'
import type { Scene } from '../../challenges/lib/challenges'
import '../../../styles/phone.css'

// /screen on a phone: the same live data as the big screen, as a page you can scroll.

export function PhoneOverview() {
  const [params] = useState(() => new URLSearchParams(window.location.search))
  const [scene, setScene] = useState<Scene>(() => CHALLENGE_LIST.find((t) => t.scene === params.get('scene'))?.scene ?? 'memes')
  const tab = CHALLENGE_LIST.find((t) => t.scene === scene)!
  // came here right after sending something that is reviewed first
  const waiting = params.get('sent') === '1' && params.get('scene') === scene

  return (
    <div className="po">
      <header>
        <span className="po-say">Servus!</span>
        <strong>hackaTUM 2026</strong>
      </header>
      <nav aria-label="Challenges">
        {CHALLENGE_LIST.map((t) => (
          <button key={t.scene} type="button" className={t.scene === scene ? 'is-active' : ''} aria-pressed={t.scene === scene} onClick={() => setScene(t.scene)}>
            {t.phone.label}
          </button>
        ))}
      </nav>
      <main>
        {waiting && <p className="po-note">Got yours! If it passes the check, it shows up here.</p>}
        {scene === 'memes' && <PhoneMemes />}
        {scene === 'coffee' && <PhoneCoffee />}
        {scene === 'kind' && <PhoneCompliments />}
        <a className="po-join" href={`/${tab.sticker}`}>
          {tab.phone.join}
        </a>
      </main>
    </div>
  )
}
