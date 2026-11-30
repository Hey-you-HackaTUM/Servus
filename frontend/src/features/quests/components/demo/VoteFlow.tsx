import { useEffect, useMemo, useState } from 'react'
import type { MemeEntry } from '../../lib/quest'
import { Icon } from '../../../../shared/ui/Icon'
import { afterVote, nextPair } from '../../lib/pictureVote'
import { Done } from '../../../../shared/ui/Done'
import { Picture } from './Picture'
import { VersusPair } from '../../../../shared/ui/VersusPair'
import { DemoUpload } from './DemoUpload'
import type { DemoPicture } from './DemoUpload'
import { TopThree } from './TopThree'

type Props = { question: string; theme?: string; pool: MemeEntry[]; allowUpload?: boolean; showCaptions?: boolean; shownOn?: string }

/** This-or-that voting over a set of pictures: the demo meme battle (with uploads) and the photo ranking. */
export function VoteFlow({ question, theme, pool, allowUpload, showCaptions, shownOn = 'on the big screen' }: Props) {
  const [entries, setEntries] = useState<MemeEntry[]>(pool)
  const [shown, setShown] = useState<string[]>([]) // every picture only once per person
  const [voted, setVoted] = useState(0)
  const [view, setView] = useState<'vote' | 'upload' | 'sent' | 'top'>('vote')
  const [upload, setUpload] = useState<DemoPicture | null>(null)
  const pair = useMemo(() => nextPair(entries, shown), [entries, shown])

  // The chosen picture is kept by the browser until its address is given back: when another one is chosen and at the end.
  const uploadSrc = upload?.src
  useEffect(
    () => () => {
      if (uploadSrc) URL.revokeObjectURL(uploadSrc)
    },
    [uploadSrc],
  )

  const vote = (winner: MemeEntry, loser: MemeEntry) => {
    setEntries((all) => afterVote(all, winner, loser))
    setShown((ids) => [...ids, winner.id, loser.id])
    setVoted((v) => v + 1)
  }
  const skip = () => pair && setShown((ids) => [...ids, pair[0].id, pair[1].id])

  if (view === 'upload') {
    return (
      <DemoUpload
        theme={theme}
        upload={upload}
        onChoose={(file) => setUpload({ src: URL.createObjectURL(file), caption: upload?.caption ?? '' })}
        onCaption={(caption) => setUpload((u) => (u ? { ...u, caption } : u))}
        onSend={() => setView('sent')}
        onBack={() => setView('vote')}
      />
    )
  }

  if (view === 'sent') {
    return (
      <Done title="Thanks!" joyPoint>
        <p>A person checks it first. If it passes, your meme joins the battle. The favourite runs {shownOn}.</p>
        <button type="button" className="c-btn c-btn--ghost" onClick={() => setView('vote')}>
          Back to voting
        </button>
      </Done>
    )
  }

  if (view === 'top') {
    return (
      <div className="c-form">
        <TopThree entries={entries} showCaptions={showCaptions} />
        <button type="button" className="c-link" onClick={() => setView('vote')}>
          Back to voting
        </button>
      </div>
    )
  }

  return (
    <div className="c-form">
      <div className="c-step">
        <h2 className="c-question">{question}</h2>
        {voted > 0 && <span className="c-points c-points--small">{voted} voted · thanks!</span>}
      </div>

      {pair ? (
        <>
          <p className="c-small">Tap the one you like more. Stop whenever you like.</p>
          <VersusPair
            first={{ label: `Vote for: ${pair[0].alt || pair[0].caption}`, onVote: () => vote(pair[0], pair[1]), picture: <Picture entry={pair[0]} showCaption={showCaptions} /> }}
            second={{ label: `Vote for: ${pair[1].alt || pair[1].caption}`, onVote: () => vote(pair[1], pair[0]), picture: <Picture entry={pair[1]} showCaption={showCaptions} /> }}
          />
          <div className="c-links">
            <button type="button" className="c-link" onClick={skip}>
              Skip this pair
            </button>
            <button type="button" className="c-link" onClick={() => setView('top')}>
              Top 3 so far
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="c-small">You have seen every picture for now. Here is the current top 3:</p>
          <TopThree entries={entries} showCaptions={showCaptions} />
        </>
      )}

      {allowUpload && (
        <>
          <div className="c-divider">
            <span>Got a meme?</span>
          </div>
          <button type="button" className="c-btn c-btn--ghost" onClick={() => setView('upload')}>
            <Icon name="meme" size={18} /> Upload your meme
          </button>
        </>
      )}
    </div>
  )
}
