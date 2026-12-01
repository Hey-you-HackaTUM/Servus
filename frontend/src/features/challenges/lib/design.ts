// What a design is given, in types. A design is a folder:
//
//   src/challenge-types/<type>/designs/<design>/Page.tsx      what people do on their phone
//                                              /Screen.tsx    the scene on the big screen
//                                              /Results.tsx   the results in a narrow column: on a phone, and as a tile
//
// Each file's default export is a component that takes DesignProps. The folder names are the names the
// API uses: a challenge of the type "check-in" with the design "coffee" is shown by check-in/designs/coffee.

import type { ChallengeResponse, ChallengeResults, ChallengeSettings } from '../../../api/generated/model'

/** A challenge whose settings are those of one type. */
export type ChallengeOf<Settings extends ChallengeSettings> = Omit<ChallengeResponse, 'settings'> & { settings: Settings }

/** What every view of a design gets: the challenge, and what it has to show right now. */
export type DesignProps<Settings extends ChallengeSettings, Results extends ChallengeResults> = {
  challenge: ChallengeOf<Settings>
  results: Results
}

export type View = 'Page' | 'Screen' | 'Results'
