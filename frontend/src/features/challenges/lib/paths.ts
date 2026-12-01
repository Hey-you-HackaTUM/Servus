// The addresses of the public pages (the routes are in src/app/PublicApp.tsx).

export const START_PATH = '/'
export const OVERVIEW_PATH = '/screen'

/** Where people take part. */
export const pagePath = (slug: string) => `/challenges/${slug}`

/** The big screen of one challenge; on a phone it shows the results. `sent`: something was just sent for review. */
export const screenPath = (slug: string, sent = false) => `/challenges/${slug}/screen${sent ? '?sent=1' : ''}`
