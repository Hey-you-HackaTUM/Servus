// The three hackaTUM challenges with real data: what people send or vote on goes to the backend.

import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  getGetCoffeeQueryKey,
  getGetMemeBoardQueryKey,
  useCountCoffee,
  useGetAiCheckInfo,
  useGetCoffee,
  useGetMemeBoard,
  useSendCompliment,
  useUploadMeme,
  useVoteMeme,
} from '../../api/generated/challenges/challenges'
import type { Meme } from '../../api/generated/model'
import type { ApiError } from '../../api/http'
import { POLL_MEDIUM_MS, POLL_SLOW_MS } from '../../api/polling'
import { coffeeFacts } from '../../domain/hackatum'
import type { LiveQuestId } from '../../lib/challenges'
import { formatFull } from '../../lib/format'
import { Icon } from '../../lib/icons'
import { PICTURE_TYPES, shrinkImage } from '../../lib/image'
import { NO_CONNECTION } from '../../lib/messages'
import { overviewUrl } from '../../lib/overview'
import { voterId } from '../../lib/voter'
import { Done } from './Done'
import { ToOverview } from './ToOverview'

export function LiveFlow({ quest, uploads }: { quest: LiveQuestId; uploads: boolean }) {
  if (quest === 'hack-coffee') return <CoffeeFlow />
  if (quest === 'hack-kind') return <ComplimentFlow />
  return <MemeFlow uploads={uploads} />
}

function Failure({ error }: { error: ApiError | null }) {
  if (!error) return null
  const message =
    error.status === 429
      ? 'That was quick! Try again in a minute.'
      : error.detail || 'That didn’t work. Check your connection and try again.'
  return (
    <p className="c-small" role="alert">
      {message}
    </p>
  )
}

/** Says who looks at a submission, depending on how the check is set up right now. */
function useCheckNotes() {
  const { data } = useGetAiCheckInfo()
  return {
    chip: data?.used ? 'Checked by AI and our team' : 'Checked by our team',
    after: data?.automatic
      ? 'An AI checks it first. If it is unsure, a person looks.'
      : data?.used
        ? 'A person decides, with help from an AI check.'
        : 'A person checks it first.',
  }
}

/* ---------------- coffee ---------------- */

function CoffeeFlow() {
  const client = useQueryClient()
  const { data } = useGetCoffee({ query: { refetchInterval: POLL_MEDIUM_MS } })
  const add = useCountCoffee<ApiError>({
    mutation: { onSuccess: (stats) => client.setQueryData(getGetCoffeeQueryKey(), stats) },
  })

  if (add.isSuccess) {
    const total = add.data.total
    return (
      <Done title={`Coffee #${formatFull(total)}`}>
        <p>
          That makes {coffeeFacts(total).litres.toFixed(1)} Maß of coffee at hackaTUM. Have a glass of water too.
        </p>
        <ToOverview scene="coffee" stayLabel="Stay here" onStay={() => add.reset()} />
      </Done>
    )
  }
  return (
    <div className="c-form">
      {data && (
        <p className="c-small">
          <strong>{formatFull(data.total)}</strong> coffees counted so far
        </p>
      )}
      <button type="button" className="c-btn" disabled={add.isPending} onClick={() => add.mutate()}>
        <Icon name="coffee" size={18} /> {add.isPending ? 'Counting…' : 'Count my coffee'}
      </button>
      <Failure error={add.error} />
    </div>
  )
}

/* ---------------- compliments ---------------- */

const MAX_COMPLIMENT = 160

function ComplimentFlow() {
  const [text, setText] = useState('')
  const send = useSendCompliment<ApiError>()
  const notes = useCheckNotes()

  if (send.isSuccess)
    return (
      <Done title="Thanks!">
        <p>{notes.after} If it passes, it shows up on the big screen.</p>
        <ToOverview
          scene="kind"
          sent
          stayLabel="Write another one"
          onStay={() => {
            setText('')
            send.reset()
          }}
        />
      </Done>
    )
  const submit = (e: FormEvent) => {
    e.preventDefault()
    send.mutate({ data: { text } })
  }
  return (
    <form className="c-form" onSubmit={submit}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_COMPLIMENT} rows={3} placeholder="e.g. the people, the food, the 3 AM energy…" aria-label="What you love about hackaTUM" />
      <div className="c-chips">
        <span>No names, please</span>
        <span>{MAX_COMPLIMENT - text.length} characters left</span>
        <span>{notes.chip}</span>
      </div>
      <button type="submit" className="c-btn" disabled={text.trim().length < 3 || send.isPending}>
        {send.isPending ? 'Sending…' : 'Send'} <Icon name="send" size={16} />
      </button>
      <Failure error={send.error} />
    </form>
  )
}

/* ---------------- meme battle ---------------- */

const VOTES_PER_ROUND = 5 // then on to the overview (people can keep voting)

/** Two memes this device hasn't seen yet, the ones with the fewest duels first (so new uploads get votes). */
function pickPair(memes: Meme[], seen: string[]): [string, string] | null {
  const fresh = memes
    .filter((m) => !seen.includes(m.id))
    .map((m) => ({ m, order: m.duels + Math.random() * 3 }))
    .sort((a, b) => a.order - b.order)
  return fresh.length >= 2 ? [fresh[0].m.id, fresh[1].m.id] : null
}

function MemePicture({ meme }: { meme: Meme }) {
  return (
    <figure className="c-meme">
      <div className="c-meme-img">
        <img src={meme.src} alt="Meme" />
      </div>
    </figure>
  )
}

function MemeFlow({ uploads }: { uploads: boolean }) {
  const client = useQueryClient()
  const { data, isError } = useGetMemeBoard({ query: { refetchInterval: POLL_SLOW_MS } })
  const [view, setView] = useState<'vote' | 'upload'>('vote')
  const [seen, setSeen] = useState<string[]>([])
  const [pair, setPair] = useState<[string, string] | null>(null)
  const [voted, setVoted] = useState(0)
  const [roundEnd, setRoundEnd] = useState(VOTES_PER_ROUND)
  const vote = useVoteMeme<ApiError>({
    mutation: { onSettled: () => client.invalidateQueries({ queryKey: getGetMemeBoardQueryKey() }) },
  })

  const byId = new Map((data?.memes ?? []).map((m) => [m.id, m]))
  const first = pair && byId.get(pair[0])
  const second = pair && byId.get(pair[1])
  // The pair stays put while fresh data comes in; a new one is picked only when needed.
  if (data && !(first && second)) {
    const next = pickPair(data.memes, seen)
    if (next) setPair(next)
  }

  const next = () => {
    if (!pair || !data) return
    const nowSeen = [...seen, ...pair]
    setSeen(nowSeen)
    setPair(pickPair(data.memes, nowSeen))
  }
  const choose = (winner: Meme, loser: Meme) => {
    vote.mutate(
      { data: { winner_id: winner.id, loser_id: loser.id, voter_id: voterId() } },
      { onSuccess: () => setVoted((v) => v + 1) },
    )
    next()
  }

  if (view === 'upload' && uploads) return <MemeUpload onBack={() => setView('vote')} />
  if (!data) return <p className="c-small">{isError ? NO_CONNECTION : 'Loading memes…'}</p>
  if (voted >= roundEnd)
    return (
      <Done title="Thanks for voting!">
        <p>See which meme is in the lead.</p>
        <ToOverview scene="memes" stayLabel="Keep voting" onStay={() => setRoundEnd(voted + VOTES_PER_ROUND)} />
      </Done>
    )

  // Fresh start: a duel needs two memes
  if (data.memes.length < 2)
    return (
      <div className="c-form">
        <p className="c-small">The battle starts as soon as two memes are in.{uploads && ' Got a good one?'}</p>
        {uploads && (
          <button type="button" className="c-btn" onClick={() => setView('upload')}>
            <Icon name="meme" size={18} /> Upload your meme
          </button>
        )}
      </div>
    )

  return (
    <div className="c-form">
      {/* the standings live in one place for everyone: the overview (/screen) */}
      <div className="c-step">
        <h2 className="c-question">This or that?</h2>
        {voted > 0 && <span className="c-points c-points--small">{voted} voted · thanks!</span>}
      </div>
      {first && second ? (
        <>
          <p className="c-small">Tap the one you like more. Stop whenever you like.</p>
          <div className="c-versus">
            <button type="button" onClick={() => choose(first, second)} aria-label="Vote for the first meme">
              <MemePicture meme={first} />
            </button>
            <span className="c-or">or</span>
            <button type="button" onClick={() => choose(second, first)} aria-label="Vote for the second meme">
              <MemePicture meme={second} />
            </button>
          </div>
          <div className="c-links">
            <button type="button" className="c-link" onClick={next}>
              Skip this pair
            </button>
            <a className="c-link" href={overviewUrl('memes')}>
              See the overview
            </a>
          </div>
        </>
      ) : (
        <>
          <p className="c-small">You have seen every meme for now. New ones show up here.</p>
          <a className="c-btn" href={overviewUrl('memes')}>
            See the overview
          </a>
        </>
      )}
      <Failure error={vote.error} />
      {uploads && (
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

function MemeUpload({ onBack }: { onBack: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const upload = useUploadMeme<ApiError>()
  const notes = useCheckNotes()

  useEffect(() => () => URL.revokeObjectURL(preview), [preview])

  const send = async () => {
    if (file) upload.mutate({ data: { image: await shrinkImage(file) } })
  }

  if (upload.isSuccess)
    return (
      <Done title="Thanks!">
        <p>{notes.after} If it passes, your meme joins the battle.</p>
        <ToOverview scene="memes" sent stayLabel="Back to voting" onStay={onBack} />
      </Done>
    )

  return (
    <div className="c-form">
      <h2 className="c-question">Your meme</h2>
      <label className={`c-drop ${preview ? 'has-image' : ''}`}>
        <input
          type="file"
          accept={PICTURE_TYPES}
          onChange={(e) => {
            const chosen = e.target.files?.[0]
            if (!chosen) return
            setFile(chosen)
            setPreview(URL.createObjectURL(chosen))
            upload.reset()
          }}
        />
        {preview ? (
          <img src={preview} alt="Your meme" />
        ) : (
          <>
            <Icon name="meme" size={34} strokeWidth={2} />
            <strong>Tap to choose a picture</strong>
            <span>Photo or screenshot from your phone</span>
          </>
        )}
      </label>
      <div className="c-chips">
        <span>{notes.chip}</span>
        <span>No faces or names, please</span>
      </div>
      <button type="button" className="c-btn" disabled={!file || upload.isPending} onClick={send}>
        {upload.isPending ? 'Uploading…' : 'Send'} <Icon name="send" size={16} />
      </button>
      <Failure error={upload.error} />
      <button type="button" className="c-link" onClick={onBack}>
        Back to voting
      </button>
    </div>
  )
}
