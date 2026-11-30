import { NO_CONNECTION } from '../../lib/messages'

/** Shown while live data is on its way, or while the backend cannot be reached. */
export function LoadingNote({ failed }: { failed: boolean }) {
  return <p>{failed ? NO_CONNECTION : 'Loading…'}</p>
}
