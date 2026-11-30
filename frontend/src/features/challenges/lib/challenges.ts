import type { ChallengeSlug } from '../../../api/generated/model'
import type { IconName } from '../../../shared/lib/iconPaths'

type Wording = { label: string; join: string }

type ChallengeEntry = {
  slug: ChallengeSlug // the backend's name for it
  scene: string // /screen?scene=<scene>
  sticker: string // the printed address /<sticker>, which is also the code of its QR sticker
  icon: IconName
  screen: Wording // tab and call to join on the big screen
  phone: Wording // the same on the phone overview, which has less room
  unit: string // what the desk counts
}

/**
 * The three hackaTUM challenges that are backed by real data, by quest id, each with every name it goes by.
 * The stickers /meme, /coffee and /compliment are printed: never rename them.
 */
export const CHALLENGES = {
  'hack-memes': {
    slug: 'memes',
    scene: 'memes',
    sticker: 'meme',
    icon: 'meme',
    screen: { label: 'Meme battle', join: 'Vote for the funniest meme' },
    phone: { label: 'Memes', join: 'Vote or upload a meme' },
    unit: 'votes',
  },
  'hack-coffee': {
    slug: 'coffee',
    scene: 'coffee',
    sticker: 'coffee',
    icon: 'coffee',
    screen: { label: 'Coffee counter', join: 'Got a coffee? Count it' },
    phone: { label: 'Coffee', join: 'Count a coffee' },
    unit: 'coffees',
  },
  'hack-kind': {
    slug: 'compliments',
    scene: 'kind',
    sticker: 'compliment',
    icon: 'heart',
    screen: { label: 'Compliment board', join: 'Write a compliment' },
    phone: { label: 'Compliments', join: 'Write a compliment' },
    unit: 'compliments shown',
  },
} as const satisfies Record<string, ChallengeEntry>

export type LiveQuestId = keyof typeof CHALLENGES
export type Scene = (typeof CHALLENGES)[LiveQuestId]['scene']

export const isChallenge = (questId: string): questId is LiveQuestId => questId in CHALLENGES

/** In the order they are shown everywhere: the tabs, and the keys 1 2 3 on the big screen. */
export const CHALLENGE_LIST = Object.values(CHALLENGES)
