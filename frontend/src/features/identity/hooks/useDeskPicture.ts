import { useEffect, useState } from 'react'
import { http } from '../../../api/http'

/**
 * A picture that only someone who signed in may see (/api/admin/media/...). An <img> cannot send the
 * access token, so the picture is fetched like any other request of the desk and shown from an address
 * that exists only inside this page (an object URL), which is given back when the picture is no longer shown.
 *
 * Returns that address; undefined while the picture is on its way, or if it could not be fetched.
 */
export function useDeskPicture(src: string): string | undefined {
  const [shown, setShown] = useState<{ src: string; address: string }>()

  useEffect(() => {
    const givenUp = new AbortController()
    let address: string | undefined
    http<Blob>(src, { signal: givenUp.signal }).then(
      (picture) => {
        if (givenUp.signal.aborted) return
        address = URL.createObjectURL(picture)
        setShown({ src, address })
      },
      () => undefined, // not fetched: the place of the picture stays empty
    )
    return () => {
      givenUp.abort()
      if (address !== undefined) URL.revokeObjectURL(address)
    }
  }, [src])

  // after `src` changed, the address still held belongs to the picture before
  return shown?.src === src ? shown.address : undefined
}
