import type { ComponentType } from 'react'
import type { ChallengeResults, ChallengeSettings } from '../../../api/generated/model'
import type { DesignProps, View } from './design'

type ViewModule = { default: ComponentType<DesignProps<ChallengeSettings, ChallengeResults>> }

/**
 * Every view of every design, found by its place in the source tree and loaded when it is first shown.
 * Nothing lists the designs: adding the folder is enough (see ./design.ts).
 */
export const DESIGN_FILES = import.meta.glob<ViewModule>('../../../challenge-types/*/designs/*/{Page,Screen,Results}.tsx')

/** The plain look every type has. Any other design falls back to it. */
export const DEFAULT_DESIGN = 'default'

const PLACE = /\/challenge-types\/([^/]+)\/designs\/([^/]+)\/([^/]+)\.tsx$/

/**
 * The file that shows one view of a challenge: its design's if the design brings that view, otherwise the
 * default design's. Undefined for a type that has no such view at all (a type these pages do not know).
 */
export function viewFile(files: string[], type: string, design: string, view: View): string | undefined {
  const of = (wanted: string) =>
    files.find((file) => {
      const place = PLACE.exec(file)
      return place !== null && place[1] === type && place[2] === wanted && place[3] === view
    })
  return of(design) ?? of(DEFAULT_DESIGN)
}

/** The names of the designs a type has, the default one first. */
export function designsOf(files: string[], type: string): string[] {
  const names = files.flatMap((file) => {
    const place = PLACE.exec(file)
    return place !== null && place[1] === type ? [place[2]] : []
  })
  return [...new Set(names)].sort((a, b) => Number(b === DEFAULT_DESIGN) - Number(a === DEFAULT_DESIGN) || a.localeCompare(b))
}
