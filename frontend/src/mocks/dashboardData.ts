// Mock data for the dashboard mockup. Places are real (open data / well-known spots),
// all numbers are invented. Replace with API calls later.

export type LatLng = [number, number]
export type Category = 'kindness' | 'move' | 'smile' | 'talk'
export type QuestStatus = 'live' | 'draft' | 'paused'

export type Schedule = 'always' | 'weekends' | 'daytime'

export type Quest = {
  id: string
  title: string
  instruction: string // what citizens read after scanning
  category: Category
  status: QuestStatus
  place: { name: string; position: LatLng; source?: string } | null // null = works anywhere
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
    scans: 210,
    completions: 44,
    trend: [1, 2, 3, 4, 3, 2, 0, 0, 0, 0, 0, 0],
  },
]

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
