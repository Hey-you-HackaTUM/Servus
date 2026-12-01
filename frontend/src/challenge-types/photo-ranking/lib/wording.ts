/** What a design calls the pictures and the contest: the flow is the same for memes, pets or holiday photos. */
export type PhotoWording = {
  one: string // "photo"
  many: string // "photos"
  contest: string // "ranking"
}

export const PHOTO_WORDING: PhotoWording = { one: 'photo', many: 'photos', contest: 'ranking' }
