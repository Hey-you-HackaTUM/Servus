import type { ComponentType } from 'react'
import { BrowserRouter, Route, Routes, useParams } from 'react-router'
import { ChallengePage } from '../features/challenges/components/ChallengePage'
import { StartPage } from '../features/challenges/components/StartPage'
import { ChallengeScreenPage } from '../features/screen/components/ChallengeScreenPage'
import { OverviewPage } from '../features/screen/components/OverviewPage'
import { StickerPage } from '../features/stickers/components/StickerPage'

// The public pages. Plain paths, exactly what is printed on the QR codes:
//   /                          every challenge that is running
//   /challenges/<slug>         where people take part
//   /challenges/<slug>/screen  the big screen of one challenge
//   /screen                    the big screen of all of them
//   /<code>                    a scanned sticker, e.g. /coffee (older links: /s/<code>)
// (lib/paths.ts of the challenges builds these addresses.) Each challenge's own page is loaded on demand,
// by its type and design.

/** A page that is about the challenge named in the address. */
function ForChallenge({ page: Page }: { page: ComponentType<{ slug: string }> }) {
  const { slug = '' } = useParams()
  return <Page key={slug} slug={slug} />
}

function ForSticker() {
  const { code = '' } = useParams()
  return <StickerPage key={code} code={code} />
}

export function PublicApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StartPage />} />
        <Route path="/screen" element={<OverviewPage />} />
        <Route path="/challenges/:slug" element={<ForChallenge page={ChallengePage} />} />
        <Route path="/challenges/:slug/screen" element={<ForChallenge page={ChallengeScreenPage} />} />
        <Route path="/s/:code" element={<ForSticker />} />
        <Route path="/:code" element={<ForSticker />} />
        <Route path="*" element={<StartPage />} />
      </Routes>
    </BrowserRouter>
  )
}
