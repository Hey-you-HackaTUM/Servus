import { useEffect, useState } from 'react'
import { searchAddress } from '../lib/geocode'
import type { AddressHit } from '../lib/geocode'

const MIN_QUERY = 3 // characters before a search starts
const TYPING_PAUSE_MS = 300 // search once typing stops for this long

/** Address suggestions while typing: one search per pause, and a search that is overtaken is called off. */
export function useAddressSearch(onSelect: (hit: AddressHit) => void) {
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<AddressHit[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const q = query.trim()
    if (q.length < MIN_QUERY) return
    const controller = new AbortController()
    const t = setTimeout(() => {
      searchAddress(q, controller.signal)
        .then((result) => {
          setHits(result)
          setOpen(true)
        })
        .catch(() => {})
    }, TYPING_PAUSE_MS)
    return () => {
      clearTimeout(t)
      controller.abort()
    }
  }, [query])

  const choose = (hit: AddressHit) => {
    onSelect(hit)
    setQuery('')
    setHits([])
    setOpen(false)
  }

  return {
    query,
    setQuery,
    hits,
    listOpen: open && query.trim().length >= MIN_QUERY,
    choose,
    reopen: () => setOpen(hits.length > 0),
    close: () => setOpen(false),
  }
}
