export type Scene = 'memes' | 'coffee' | 'kind'

/** The overview (/screen), opened on one challenge. `sent`: something was just sent for review. */
export const overviewUrl = (scene: Scene, sent = false) => `/screen?scene=${scene}${sent ? '&sent=1' : ''}`
