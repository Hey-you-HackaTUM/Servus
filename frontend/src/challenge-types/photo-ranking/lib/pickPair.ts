import type { PhotoResponse } from '../../../api/generated/model'

const SHUFFLE = 3 // photos within this many duels of each other come in a random order

/**
 * The next two photos to choose between: ones this device has not seen yet, those with the fewest
 * duels first, so new uploads get their votes. Null when fewer than two unseen photos are left.
 * `random`: a source of numbers from 0 to 1, replaceable in tests.
 */
export function pickPair(photos: PhotoResponse[], seen: number[], random: () => number = Math.random): [number, number] | null {
  const fresh = photos
    .filter((photo) => !seen.includes(photo.id))
    .map((photo) => ({ id: photo.id, order: photo.duels + random() * SHUFFLE }))
    .sort((a, b) => a.order - b.order)
  return fresh.length >= 2 ? [fresh[0].id, fresh[1].id] : null
}
