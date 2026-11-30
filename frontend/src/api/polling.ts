// How often an open page asks the backend again. Kept in one place so the load is easy to see:
// pages stay open for hours and every visitor polls.

/** What people watch change: the event screen, the phone overview, the desk and its moderation list. */
export const POLL_FAST_MS = 3000

/** What changes now and then while someone looks: a challenge's text and state, the coffee count, the desk's meme list. */
export const POLL_MEDIUM_MS = 5000

/** What may lag a little: the memes to vote on, the scan counts of the stickers. */
export const POLL_SLOW_MS = 10_000
