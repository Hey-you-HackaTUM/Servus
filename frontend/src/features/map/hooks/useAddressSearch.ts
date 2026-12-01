import { useEffect, useEffectEvent, useState } from 'react'
import type { Place } from '../../../api/generated/model'
import { searchAddress } from '../lib/geocode'
import type { AddressHit } from '../lib/geocode'

const MIN_QUERY = 3 // characters before a search starts
const TYPING_PAUSE_MS = 300 // search once typing stops for this long

/**
 * Address suggestions while typing: one search per pause, and a search that is overtaken is called off.
 * `near` says where the map is looking when the search starts (null: nowhere in particular).
 */
export function useAddressSearch(onSelect: (hit: AddressHit) => void, near: () => Place | null) {
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<AddressHit[]>([])
  const [open, setOpen] = useState(false)
  const lookingAt = useEffectEvent(near) // asked when a search starts; a map that moved does not start one

  useEffect(() => {
    const typed = query.trim()
    if (typed.length < MIN_QUERY) return
    const controller = new AbortController()
    const pause = setTimeout(() => {
      searchAddress(typed, lookingAt(), controller.signal)
        .then((found) => {
          setHits(found)
          setOpen(true)
        })
        .catch(() => {}) // called off, or the network is down: the list stays as it was
    }, TYPING_PAUSE_MS)
    return () => {
      clearTimeout(pause)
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
