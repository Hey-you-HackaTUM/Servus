// How often an open page asks the backend again. Kept in one place so the load is easy to see:
// pages stay open for hours and every visitor polls.

/** What people watch change: the big screens, the results on a phone, the desk's review list. */
export const POLL_FAST_MS = 3000

/** What changes now and then while someone looks: a challenge's text and state, the desk's lists. */
export const POLL_MEDIUM_MS = 5000

/** What may lag a little: the results behind a page where people take part, the scan counts of the stickers. */
export const POLL_SLOW_MS = 10_000
