import { lazy } from 'react'
import type { ChallengeResponse, ChallengeResults } from '../../../api/generated/model'
import type { View } from '../lib/design'
import { DESIGN_FILES, viewFile } from '../lib/designFiles'

// One component per file of a design, made once: each loads its file when it is first shown.
const VIEWS = Object.fromEntries(Object.entries(DESIGN_FILES).map(([file, load]) => [file, lazy(load)]))

type Props = { view: View; challenge: ChallengeResponse; results: ChallengeResults }

/**
 * One view of a challenge, drawn by the design the challenge names (or the default design of its type).
 * It needs a Suspense boundary around it: the design's file is loaded on demand.
 */
export function DesignView({ view, challenge, results }: Props) {
  const file = viewFile(Object.keys(DESIGN_FILES), challenge.type, challenge.design, view)
  const Found = file === undefined ? undefined : VIEWS[file]
  // A design only ever gets the settings and results of its own type. Anything else means the backend
  // knows a type that these pages do not know yet.
  if (!Found || challenge.settings.type !== challenge.type || results.type !== challenge.type) {
    return <p className="unknown-type">This page cannot show “{challenge.title}” yet. Please reload it in a moment.</p>
  }
  return <Found challenge={challenge} results={results} />
}
