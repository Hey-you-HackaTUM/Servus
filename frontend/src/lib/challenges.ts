/** Quest ids that are backed by real data, and the challenge each one belongs to. */
export const LIVE_QUESTS = { 'hack-memes': 'memes', 'hack-coffee': 'coffee', 'hack-kind': 'compliments' } as const

export type LiveQuestId = keyof typeof LIVE_QUESTS

export const isChallenge = (questId: string): questId is LiveQuestId => questId in LIVE_QUESTS
