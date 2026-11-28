import { useState } from 'react'
import { reactToEntry } from '../api/client'
import type { Entry } from '../api/client'

const KEY = 'servus-reacted'

function loadReacted(): number[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

type Props = { entries: Entry[]; reaction: string; empty: string; onReacted: () => void }

/** Approved entries with one reaction per phone. */
export function EntryList({ entries, reaction, empty, onReacted }: Props) {
  const [reacted, setReacted] = useState(loadReacted)

  const react = async (id: number) => {
    const next = [...reacted, id]
    setReacted(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* private mode: the reaction still counts */
    }
    await reactToEntry(id).catch(() => {})
    onReacted()
  }

  if (!entries.length) return <p className="empty-note">{empty}</p>

  return (
    <ul className="entries">
      {entries.map((e) => (
        <li key={e.id}>
          <p>{e.text}</p>
          <button type="button" onClick={() => react(e.id)} disabled={reacted.includes(e.id)}>
            {reaction} {e.reactions > 0 && <b>{e.reactions}</b>}
          </button>
        </li>
      ))}
    </ul>
  )
}
