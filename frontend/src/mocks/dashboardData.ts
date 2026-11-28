// Mock data for the dashboard mockup. Places are real (open data / well-known spots),
// all numbers are invented. Replace with API calls later.

export type LatLng = [number, number]
export type Category = 'kindness' | 'move' | 'smile' | 'talk'
export type QuestStatus = 'live' | 'draft' | 'paused'

export type Schedule = 'always' | 'weekends' | 'daytime'

// Quest toolbox: the building block decides what people do after scanning and where it ends up.
export type Mechanic = 'checkin' | 'text' | 'relay' | 'poll' | 'meme' | 'ranking'
// Sample pictures for the mock memes (stand-ins for images people upload).
export const MEME_TEMPLATES = ['frauenkirche', 'brezn', 'ubahn', 'eisbach'] as const
export type MemeTemplate = (typeof MEME_TEMPLATES)[number]
export const MEME_LABEL: Record<MemeTemplate, string> = {
  frauenkirche: 'Frauenkirche',
  brezn: 'Brezn',
  ubahn: 'U-Bahn',
  eisbach: 'Eisbach',
}

export type MechanicConfig = {
  question: string // text answer, poll, meme prompt
  options: string[] // poll
  starter: string // relay: the first message before anyone has left one
  imageSet: string // ranking: which curated picture set is ranked
}

export const MECHANICS: Record<
  Mechanic,
  { label: string; icon: 'check' | 'text' | 'relay' | 'poll' | 'meme' | 'rank'; blurb: string; moderated: boolean }
> = {
  checkin: { label: 'Check-in', icon: 'check', blurb: 'Do it, tap “I did it!”', moderated: false },
  text: { label: 'Text answer', icon: 'text', blurb: 'Answer a question', moderated: true },
  relay: { label: 'Relay', icon: 'relay', blurb: 'Leave a note for the next person', moderated: true },
  poll: { label: 'Poll', icon: 'poll', blurb: 'Pick one of a few answers', moderated: false },
  meme: { label: 'Meme battle', icon: 'meme', blurb: 'Upload memes, vote this or that', moderated: true },
  ranking: { label: 'Photo ranking', icon: 'rank', blurb: 'Rank a set of pictures', moderated: false },
}

export function defaultConfig(mechanic: Mechanic): MechanicConfig {
  return {
    question: '',
    options: mechanic === 'poll' ? ['', ''] : [],
    starter: '',
    imageSet: mechanic === 'ranking' ? 'landmarks' : '',
  }
}

function setup(mechanic: Mechanic, config: Partial<MechanicConfig> = {}) {
  return { mechanic, config: { ...defaultConfig(mechanic), ...config } }
}

export type Quest = {
  id: string
  title: string
  instruction: string // what citizens read after scanning
  category: Category
  status: QuestStatus
  mechanic: Mechanic
  config: MechanicConfig
  place: { name: string; position: LatLng; source?: string; address?: string } | null // null = works anywhere
  radius: number // metres around the place where stickers count for this quest
  schedule: Schedule
  goal: { label: string; target: number; unit: string } | null // shared city-wide goal
  scans: number
  completions: number
  trend: number[] // completions per hour, last 12 h
}

export const SCHEDULES: Record<Schedule, string> = {
  always: 'Always',
  weekends: 'Weekends',
  daytime: '8:00–20:00',
}

export type StickerSpot = {
  id: string
  name: string
  position: LatLng
  scans: number
  completions: number
  questId: string | null // nearest quest, null = blind spot
}

export type ReviewCheck = { ok: boolean; label: string }

export type Moment = {
  id: string
  text: string
  place: string
  position: LatLng
  category: Category
  createdAt: number
  heyYouToo: number
  status: 'approved' | 'pending'
  checks?: ReviewCheck[]
  suggestion?: string
}

export const MUNICH_CENTER: LatLng = [48.1372, 11.5755]

// The pitch identity allows only ink, blue, yellow and white. Categories therefore share one
// colour and are told apart by their icon (which also works without colour vision).
export const CATEGORY: Record<Category, { label: string; color: string; glyph: string }> = {
  kindness: { label: 'Kindness', color: '#15171E', glyph: '#F2D874' },
  move: { label: 'Move', color: '#15171E', glyph: '#F2D874' },
  smile: { label: 'Smile', color: '#15171E', glyph: '#F2D874' },
  talk: { label: 'Talk', color: '#15171E', glyph: '#F2D874' },
}

export const STAIRWAY = { label: 'Stairway to Joy', current: 2140, target: 2962, stations: 12 }

export const kpis = {
  joyTotal: 48910,
  completionsToday: 1284,
  completionsDelta: 0.12,
  scansToday: 3412,
  scansDelta: 0.08,
  heyYouTooToday: 2207,
  heyYouTooDelta: 0.21,
  trends: {
    completions: [38, 52, 71, 118, 84, 63, 79, 112, 97, 121, 104, 133],
    scans: [96, 131, 170, 288, 214, 160, 190, 260, 231, 302, 266, 318],
    heyYouToo: [40, 61, 88, 142, 120, 96, 118, 171, 160, 205, 188, 236],
  },
}

export const quests: Quest[] = [
  {
    id: 'stairway',
    title: 'Stairway to Joy',
    instruction: 'Take the stairs instead of the escalator. Every step brings Munich closer to the top of the Zugspitze.',
    category: 'move',
    status: 'live',
    place: { name: 'U Sendlinger Tor + 11 stations', position: [48.1339, 11.567] },
    radius: 250,
    schedule: 'always',
    goal: { label: 'Climb the Zugspitze together', target: 2962, unit: 'm' },
    ...setup('checkin'),
    scans: 812,
    completions: 655,
    trend: [20, 31, 48, 66, 52, 40, 44, 61, 58, 70, 66, 79],
  },
  {
    id: 'servus-bench',
    title: 'Say "Servus" on the Ratschbankerl',
    instruction: 'Sit down on the Ratschbankerl and say “Servus” to whoever sits next to you. That’s it.',
    category: 'talk',
    status: 'live',
    place: { name: 'Luise-Kieselbach-Platz', position: [48.11289, 11.51766], source: 'Ratschbankerl · open data' },
    radius: 80,
    schedule: 'daytime',
    goal: null,
    ...setup('relay', { starter: 'Servus! I sat here this morning with a coffee and watched the pigeons. Your turn.' }),
    scans: 164,
    completions: 61,
    trend: [2, 3, 4, 6, 5, 4, 5, 7, 6, 8, 7, 9],
  },
  {
    id: 'valentin',
    title: 'Tell a Karl Valentin joke at his fountain',
    instruction: 'Tell a Karl Valentin joke at his fountain. Don’t know one? “Everything has an end, only the sausage has two.”',
    category: 'smile',
    status: 'live',
    place: { name: 'Karl-Valentin-Brunnen', position: [48.13497, 11.57548], source: 'Trinkbrunnen · open data' },
    radius: 120,
    schedule: 'always',
    goal: null,
    ...setup('text', { question: 'Your favourite Karl Valentin line?' }),
    scans: 388,
    completions: 201,
    trend: [6, 9, 14, 22, 18, 15, 17, 24, 21, 26, 23, 30],
  },
  {
    id: 'door',
    title: 'Hold the door for someone',
    instruction: 'Hold the door for the next person. Bonus points for a smile.',
    category: 'kindness',
    status: 'live',
    place: null,
    radius: 0,
    schedule: 'always',
    goal: null,
    ...setup('checkin'),
    scans: 1190,
    completions: 402,
    trend: [14, 20, 28, 41, 33, 26, 30, 38, 35, 44, 39, 48],
  },
  {
    id: 'smile',
    title: 'Share a smile with a stranger',
    instruction: 'Smile at a stranger today. Most people smile back.',
    category: 'smile',
    status: 'live',
    place: null,
    radius: 0,
    schedule: 'always',
    goal: null,
    ...setup('checkin'),
    scans: 940,
    completions: 511,
    trend: [16, 22, 30, 47, 39, 31, 36, 45, 41, 52, 47, 57],
  },
  {
    id: 'eisbach',
    title: 'Cheer for an Eisbach surfer',
    instruction: 'Cheer for the next surfer who catches the wave. Loud is fine.',
    category: 'smile',
    status: 'live',
    place: { name: 'Eisbachwelle', position: [48.1435, 11.5878] },
    radius: 150,
    schedule: 'weekends',
    goal: null,
    ...setup('poll', { question: 'Best way to watch the Eisbach surfers?', options: ['From the bridge', 'Right next to the wave', 'With a Brezn on the wall', 'I prefer to surf myself'] }),
    scans: 276,
    completions: 158,
    trend: [3, 5, 9, 14, 12, 10, 12, 16, 15, 19, 17, 21],
  },
  {
    id: 'bus-driver',
    title: 'Thank your bus driver',
    instruction: 'Say thank you to your bus driver when you get off.',
    category: 'kindness',
    status: 'draft',
    place: { name: 'Münchner Freiheit', position: [48.1617, 11.5862] },
    radius: 200,
    schedule: 'always',
    goal: null,
    ...setup('text', { question: 'Say thank you to your bus driver' }),
    scans: 0,
    completions: 0,
    trend: [],
  },
  {
    id: 'favourite-spot',
    title: 'Ask someone for their favourite spot',
    instruction: 'Ask someone at the tower for their favourite spot in Munich, then tell them yours.',
    category: 'talk',
    status: 'paused',
    place: { name: 'Chinesischer Turm', position: [48.1527, 11.5921] },
    radius: 150,
    schedule: 'weekends',
    goal: null,
    ...setup('relay', { starter: 'My favourite spot: the Monopteros steps at sunset. Bring a Brezn.' }),
    scans: 210,
    completions: 44,
    trend: [1, 2, 3, 4, 3, 2, 0, 0, 0, 0, 0, 0],
  },
]

// The three hackaTUM challenges (shown together on /screen).
quests.unshift(
  {
    id: 'hack-memes',
    title: 'Meme of hackaTUM',
    instruction: 'Two memes, one tap: which one is funnier? Vote as often as you like. Got a meme? Upload it.',
    category: 'smile',
    status: 'live',
    place: null,
    radius: 0,
    schedule: 'always',
    goal: null,
    ...setup('meme', { question: 'Your best hackathon moment' }),
    scans: 640,
    completions: 410,
    trend: [10, 14, 22, 30, 26, 19, 24, 33, 29, 36, 34, 41],
  },
  {
    id: 'hack-coffee',
    title: 'Coffee counter',
    instruction: 'Got a coffee from this machine? Tap the button. Every cup goes on the big hackaTUM stack.',
    category: 'move',
    status: 'live',
    place: null,
    radius: 0,
    schedule: 'always',
    goal: null,
    ...setup('checkin'),
    scans: 1310,
    completions: 1188,
    trend: [40, 52, 61, 58, 44, 30, 22, 48, 66, 71, 60, 64],
  },
  {
    id: 'hack-kind',
    title: 'Compliment board',
    instruction: 'Say something nice about someone here. After a quick check it shows up on the big screen.',
    category: 'kindness',
    status: 'live',
    place: null,
    radius: 0,
    schedule: 'always',
    goal: null,
    ...setup('text', { question: 'Who made your hackaTUM better, and how?' }),
    scans: 380,
    completions: 214,
    trend: [4, 6, 9, 12, 10, 8, 11, 15, 14, 17, 16, 20],
  },
)

quests.push({
  id: 'meme-week',
  title: 'Munich meme of the week',
  instruction: 'Tap the funnier one, as often as you like. Got a meme yourself? Upload it. The favourite runs on the Marienplatz display on Friday.',
  category: 'smile',
  status: 'live',
  place: null,
  radius: 0,
  schedule: 'always',
  goal: null,
  ...setup('meme', { question: 'What makes Munich Munich?' }),
  scans: 540,
  completions: 233,
  trend: [8, 11, 15, 22, 19, 16, 18, 24, 21, 27, 25, 31],
})

quests.push({
  id: 'beautiful-spot',
  title: "Munich's most beautiful spot",
  instruction: 'Two pictures, one tap: which spot do you like more? Stop whenever you like.',
  category: 'smile',
  status: 'live',
  place: null,
  radius: 0,
  schedule: 'always',
  goal: null,
  ...setup('ranking', { question: 'Which spot is more beautiful?', imageSet: 'landmarks' }),
  scans: 310,
  completions: 188,
  trend: [5, 7, 9, 12, 11, 10, 12, 15, 13, 16, 15, 18],
})

export const stickerSpots: StickerSpot[] = [
  { id: '7F3', name: 'Marienplatz', position: [48.1374, 11.5755], scans: 310, completions: 142, questId: 'valentin' },
  { id: 'A12', name: 'U Sendlinger Tor', position: [48.1339, 11.567], scans: 288, completions: 231, questId: 'stairway' },
  { id: 'B07', name: 'Odeonsplatz', position: [48.1426, 11.5776], scans: 140, completions: 61, questId: 'eisbach' },
  { id: 'C33', name: 'Luise-Kieselbach-Platz', position: [48.11289, 11.51766], scans: 47, completions: 19, questId: 'servus-bench' },
  { id: 'D21', name: 'Ostbahnhof', position: [48.1275, 11.6045], scans: 122, completions: 30, questId: 'stairway' },
  { id: 'E05', name: 'Olympiapark', position: [48.1731, 11.5466], scans: 95, completions: 52, questId: null },
  { id: 'F18', name: 'Harras', position: [48.1177, 11.5365], scans: 66, completions: 12, questId: 'stairway' },
  { id: 'G40', name: 'Münchner Freiheit', position: [48.1617, 11.5862], scans: 104, completions: 48, questId: 'bus-driver' },
  { id: 'H02', name: 'Hauptbahnhof', position: [48.1402, 11.5601], scans: 212, completions: 0, questId: null },
  { id: 'J11', name: 'Wettersteinplatz', position: [48.10929, 11.57521], scans: 58, completions: 0, questId: null },
  { id: 'K09', name: 'Eisbachwelle', position: [48.1435, 11.5878], scans: 131, completions: 88, questId: 'eisbach' },
]

/** People land here, but no quest is nearby. */
export const blindSpots = [
  { spotId: 'H02', hint: 'Arrival point for thousands. A "Welcome to Munich" quest would fit.' },
  { spotId: 'J11', hint: 'The Ratschbankerl of Untergiesing is right here (open data).' },
  { spotId: 'E05', hint: 'Busy on weekends, no quest within 800 m.' },
]

const MIN = 60_000
const now = Date.now()

export const moments: Moment[] = [
  {
    id: 'm1',
    text: 'Someone carried a stroller up 43 steps at Sendlinger Tor. The whole platform clapped.',
    place: 'U Sendlinger Tor',
    position: [48.1339, 11.567],
    category: 'move',
    createdAt: now - 2 * MIN,
    heyYouToo: 31,
    status: 'approved',
  },
  {
    id: 'm2',
    text: 'Said "Servus" to the man on the Ratschbankerl. We talked about the Eisbach for 20 minutes.',
    place: 'Luise-Kieselbach-Platz',
    position: [48.11289, 11.51766],
    category: 'talk',
    createdAt: now - 6 * MIN,
    heyYouToo: 18,
    status: 'approved',
  },
  {
    id: 'm3',
    text: 'Told a Karl Valentin joke at the fountain. A tourist laughed, then asked me to explain it.',
    place: 'Viktualienmarkt',
    position: [48.13497, 11.57548],
    category: 'smile',
    createdAt: now - 9 * MIN,
    heyYouToo: 44,
    status: 'approved',
  },
  {
    id: 'm4',
    text: 'The driver of the 58 at 7:42 waited for me and smiled. Thank you!',
    place: 'Münchner Freiheit',
    position: [48.1617, 11.5862],
    category: 'kindness',
    createdAt: now - 1 * MIN,
    heyYouToo: 0,
    status: 'pending',
    checks: [
      { ok: true, label: 'Friendly' },
      { ok: true, label: 'No names' },
      { ok: false, label: 'Line + time could identify the driver' },
    ],
    suggestion: 'A bus driver waited for me this morning and smiled. Thank you!',
  },
  {
    id: 'm5',
    text: 'Held the door at Odeonsplatz for six people in a row. Felt like a doorman.',
    place: 'Odeonsplatz',
    position: [48.1426, 11.5776],
    category: 'kindness',
    createdAt: now - 3 * MIN,
    heyYouToo: 0,
    status: 'pending',
    checks: [
      { ok: true, label: 'Friendly' },
      { ok: true, label: 'No names' },
      { ok: true, label: 'No personal data' },
    ],
  },
]

/** New moments that arrive during the live simulation. */
export const incomingMoments: Omit<Moment, 'id' | 'createdAt' | 'heyYouToo' | 'status'>[] = [
  {
    text: 'A kid waved at the whole U3 and everyone waved back.',
    place: 'Olympiapark',
    position: [48.1731, 11.5466],
    category: 'smile',
    checks: [
      { ok: true, label: 'Friendly' },
      { ok: true, label: 'No names' },
      { ok: true, label: 'No personal data' },
    ],
  },
  {
    text: 'Two strangers on the Ratschbankerl shared a Brezn and swapped Wiesn stories.',
    place: 'Wettersteinplatz',
    position: [48.10929, 11.57521],
    category: 'talk',
    checks: [
      { ok: true, label: 'Friendly' },
      { ok: true, label: 'No names' },
      { ok: true, label: 'No personal data' },
    ],
  },
  {
    text: 'Gave my umbrella to Anna from the bakery on Sendlinger Straße.',
    place: 'Sendlinger Tor',
    position: [48.1339, 11.567],
    category: 'kindness',
    checks: [
      { ok: true, label: 'Friendly' },
      { ok: false, label: 'Contains a first name + workplace' },
      { ok: true, label: 'No insults' },
    ],
    suggestion: 'Gave my umbrella to someone from the bakery around the corner.',
  },
]

// Completions per hour today (until now) and on a typical Saturday.
export const CURRENT_HOUR = 14
export const hourlyToday = [3, 1, 0, 0, 1, 6, 22, 71, 118, 84, 63, 79, 112, 97, 121]
export const hourlyTypical = [5, 2, 1, 0, 1, 5, 18, 60, 97, 80, 66, 82, 104, 92, 110, 118, 131, 149, 126, 88, 61, 38, 20, 10]

// Quests completed today per district (by Stadtbezirk number).
export const districtCompletions: Record<string, number> = {
  '01': 312, '02': 268, '03': 241, '04': 156, '05': 198, '06': 121, '07': 143, '08': 97, '09': 174,
  '10': 58, '11': 77, '12': 131, '13': 109, '14': 64, '15': 49, '16': 88, '17': 92, '18': 83,
  '19': 71, '20': 38, '21': 66, '22': 29, '23': 34, '24': 41, '25': 87,
}

export const TIME_RANGES = [
  { id: 'today', label: 'Today', factor: 1, compare: 'last Saturday' },
  { id: '7d', label: '7 days', factor: 6.4, compare: 'previous 7 days' },
  { id: '30d', label: '30 days', factor: 27, compare: 'previous 30 days' },
] as const

export type TimeRangeId = (typeof TIME_RANGES)[number]['id']

// ----- Citizen side (after scanning) -----

/** Which quest a sticker leads to. RATHAUS is the QR code on the city hall display. */
/** Offline fallback only: the backend's tags decide what a sticker opens (backend/app/services/db.py seeds the same). */
export const STICKER_QUEST: Record<string, string> = {
  // hackaTUM posters (design/hackatum): <host>/meme, /coffee, /compliment
  MEME: 'hack-memes',
  COFFEE: 'hack-coffee',
  COMPLIMENT: 'hack-kind',
  RATHAUS: 'meme-week',
  '7F3': 'valentin',
  A12: 'stairway',
  B07: 'eisbach',
  C33: 'servus-bench',
  K09: 'eisbach',
  G40: 'bus-driver',
}

/** The last message left at a relay quest (shown to the next person). */
export const relayInbox: Record<string, string> = {
  'servus-bench': 'Sat here with a thermos of coffee and talked to a lady about her dachshund for 20 minutes. Best break all week.',
  'favourite-spot': 'The Monopteros steps at sunset. Bring a Brezn and someone to share it with.',
}

export const pollVotes: Record<string, number[]> = {
  eisbach: [142, 96, 61, 23],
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

// Sample memes in real formats (phone screenshot, 4:5, square, landscape, wide banner), text inside the image.
export const memeEntries: MemeEntry[] = [
  { id: 'm-hack-coffee', src: '/memes/hack-coffee.jpg', alt: 'The coffee machine: my only teammate still awake', caption: '', rating: 1110, seen: 12 },
  { id: 'm-hack-3am', src: '/memes/hack-3am.jpg', alt: 'My code at 3 AM: it works, nobody knows why', caption: '', rating: 1095, seen: 11 },
  { id: 'm-hack-demo', src: '/memes/hack-demo.jpg', alt: 'Demo in 5 minutes: git push --force', caption: '', rating: 1070, seen: 10 },
  { id: 'm-hack-wifi', src: '/memes/hack-wifi.jpg', alt: 'Hackathon wifi: 1 bar, 1000 people', caption: '', rating: 1040, seen: 9 },
  { id: 'm-hack-sleep', src: '/memes/hack-sleep.jpg', alt: 'Sleeping bag: packed. Sleep: not packed', caption: '', rating: 1020, seen: 8 },
  { id: 'm-stairs', src: '/memes/stairs-portrait.jpg', alt: 'Me: taking the stairs. The escalator: am I a joke to you', caption: '', rating: 1080, seen: 14 },
  { id: 'm-u6', src: '/memes/u6-landscape.jpg', alt: 'When the U6 is on time. Nobody trusts it', caption: '', rating: 1120, seen: 18 },
  { id: 'm-alps', src: '/memes/alps-square.jpg', alt: 'Föhn in Munich. The Alps are right there', caption: '', rating: 1010, seen: 9 },
  { id: 'm-brezn', src: '/memes/brezn-4x5.jpg', alt: 'Breakfast? But make it a knot', caption: '', rating: 990, seen: 7 },
  { id: 'm-wiesn', src: '/memes/wiesn-wide.jpg', alt: 'September. We call it Oktoberfest', caption: '', rating: 1045, seen: 4 },
  { id: 'm-bike', src: '/memes/bike-tall.jpg', alt: "It's raining. Munich cyclists: so?", caption: '', rating: 1005, seen: 3 },
  { id: 'm-towers', art: 'frauenkirche', caption: 'Lost? Just walk towards the two domes.', rating: 1000, seen: 1 },
  { id: 'm-eisbach', art: 'eisbach', caption: 'Cheering counts as cardio', rating: 970, seen: 2 },
]

/** Curated picture sets for the photo ranking block (no uploads, nothing to moderate). */
export const IMAGE_SETS: Record<string, { label: string; source: string; items: MemeEntry[] }> = {
  landmarks: {
    label: 'Munich spots (sample drawings)',
    source: 'Sample set. Swap for e.g. city archive photos.',
    items: [
      { id: 'l-towers', art: 'frauenkirche', caption: 'Frauenkirche', rating: 1000, seen: 5 },
      { id: 'l-eisbach', art: 'eisbach', caption: 'Eisbachwelle', rating: 1000, seen: 4 },
      { id: 'l-ubahn', art: 'ubahn', caption: 'Stairs at Sendlinger Tor', rating: 1000, seen: 3 },
      { id: 'l-brezn', art: 'brezn', caption: 'Viktualienmarkt', rating: 1000, seen: 2 },
    ],
  },
  memes: {
    label: 'hackaTUM memes (sample)',
    source: 'Pictures the team collected, with permission. Drop real ones into public/memes/.',
    items: memeEntries.filter((e) => e.src),
  },
}
