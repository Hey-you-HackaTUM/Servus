// The quest model: what a quest is, the building blocks it can use and the labels the desk and the
// citizen view share. No data lives here; the sample quests are in src/mocks/dashboardData.ts.

import type { LatLng } from '../../../shared/lib/geo'

export type Category = 'kindness' | 'move' | 'smile' | 'talk'
export type QuestStatus = 'live' | 'draft' | 'paused'

export type Schedule = 'always' | 'weekends' | 'daytime'

// Quest toolbox: the building block decides what people do after scanning and where it ends up.
export type Mechanic = 'checkin' | 'text' | 'relay' | 'poll' | 'meme' | 'ranking'

export type MechanicConfig = {
  question: string // text answer, poll, meme prompt
  options: string[] // poll
  starter: string // relay: the first message before anyone has left one
  imageSet: string // ranking: which curated picture set is ranked
}

type MechanicInfo = {
  label: string
  icon: 'check' | 'text' | 'relay' | 'poll' | 'meme' | 'rank'
  blurb: string
  moderated: boolean
  moderationNote: string // what the editor says about checking the answers
  question?: { label: string; placeholder: string } // the question field of the editor, for blocks that ask something
}

const CHECKED_ANSWERS = 'Answers are checked before anyone sees them. See Moderation.'
const NO_FREE_TEXT = 'No free text, so there is nothing to moderate.'

export const MECHANICS: Record<Mechanic, MechanicInfo> = {
  checkin: { label: 'Check-in', icon: 'check', blurb: 'Do it, tap “I did it!”', moderated: false, moderationNote: NO_FREE_TEXT },
  text: {
    label: 'Text answer',
    icon: 'text',
    blurb: 'Answer a question',
    moderated: true,
    moderationNote: CHECKED_ANSWERS,
    question: { label: 'Question', placeholder: 'e.g. Your favourite spot in Giesing?' },
  },
  relay: { label: 'Relay', icon: 'relay', blurb: 'Leave a note for the next person', moderated: true, moderationNote: CHECKED_ANSWERS },
  poll: {
    label: 'Poll',
    icon: 'poll',
    blurb: 'Pick one of a few answers',
    moderated: false,
    moderationNote: NO_FREE_TEXT,
    question: { label: 'Question', placeholder: 'e.g. Best Biergarten in Munich?' },
  },
  meme: {
    label: 'Meme battle',
    icon: 'meme',
    blurb: 'Upload memes, vote this or that',
    moderated: true,
    moderationNote: 'Visitor uploads are checked before anyone can vote on them. See Moderation.',
    question: { label: 'Theme of this round', placeholder: 'e.g. What makes Munich Munich?' },
  },
  ranking: {
    label: 'Photo ranking',
    icon: 'rank',
    blurb: 'Rank a set of pictures',
    moderated: false,
    moderationNote: 'Only pictures you provide, so there is nothing to moderate.',
    question: { label: 'Question', placeholder: 'e.g. Which spot is more beautiful?' },
  },
}

export function defaultConfig(mechanic: Mechanic): MechanicConfig {
  return {
    question: '',
    options: mechanic === 'poll' ? ['', ''] : [],
    starter: '',
    imageSet: mechanic === 'ranking' ? 'landmarks' : '',
  }
}

export type QuestPlace = { name: string; position: LatLng; source?: string; address?: string }

export type Quest = {
  id: string
  title: string
  instruction: string // what citizens read after scanning
  category: Category
  status: QuestStatus
  mechanic: Mechanic
  config: MechanicConfig
  place: QuestPlace | null // null = works anywhere
  radius: number // metres around the place where stickers count for this quest
  schedule: Schedule
  goal: { label: string; target: number; unit: string } | null // shared city-wide goal
  scans: number
  completions: number
  trend: number[] // completions per hour, last 12 h
}

/** Share of scans that ended in a completed quest (0–1); 0 while nobody has scanned. */
export const completionShare = (quest: Pick<Quest, 'scans' | 'completions'>) => (quest.scans > 0 ? quest.completions / quest.scans : 0)

export const SCHEDULES: Record<Schedule, string> = {
  always: 'Always',
  weekends: 'Weekends',
  daytime: '8:00–20:00',
}

// The pitch identity allows only ink, blue, yellow and white. Categories therefore share one
// colour and are told apart by their icon (which also works without colour vision).
export const CATEGORY: Record<Category, { label: string; color: string; glyph: string }> = {
  kindness: { label: 'Kindness', color: '#15171E', glyph: '#F2D874' },
  move: { label: 'Move', color: '#15171E', glyph: '#F2D874' },
  smile: { label: 'Smile', color: '#15171E', glyph: '#F2D874' },
  talk: { label: 'Talk', color: '#15171E', glyph: '#F2D874' },
}

export type StickerSpot = {
  id: string
  name: string
  position: LatLng
  scans: number
  completions: number
  questId: string | null // nearest quest, null = blind spot
}

export type Moment = {
  id: string
  text: string
  place: string
  position: LatLng
  category: Category
  heyYouToo: number
}

// Sample pictures for the mock memes (stand-ins for images people upload).
export const MEME_TEMPLATES = ['frauenkirche', 'brezn', 'ubahn', 'eisbach'] as const
export type MemeTemplate = (typeof MEME_TEMPLATES)[number]
export const MEME_LABEL: Record<MemeTemplate, string> = {
  frauenkirche: 'Frauenkirche',
  brezn: 'Brezn',
  ubahn: 'U-Bahn',
  eisbach: 'Eisbach',
}

/** A picture in a vote: an uploaded meme (`src`) or, in this mockup, a flat sample drawing (`art`). */
export type MemeEntry = {
  id: string
  art?: MemeTemplate
  src?: string
  alt?: string
  caption: string
  rating: number
  seen: number
}
