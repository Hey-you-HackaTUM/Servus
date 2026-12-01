import { useCallback, useEffect, useRef, useState } from 'react'

const SHOWN_MS = 3500

/** One short message at a time. A new message replaces the one on screen and gets its full time. */
export function useToast() {
  const [toast, setToast] = useState<string | null>(null)
  const hiding = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const flash = useCallback((message: string) => {
    clearTimeout(hiding.current) // otherwise the timer of the previous message would hide this one early
    setToast(message)
    hiding.current = setTimeout(() => setToast(null), SHOWN_MS)
  }, [])

  useEffect(() => () => clearTimeout(hiding.current), [])

  return { toast, flash }
}
