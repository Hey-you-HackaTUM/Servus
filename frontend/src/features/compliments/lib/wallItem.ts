import type { Compliment } from '../../../api/generated/model'

/** A compliment on the wall: which bubble it sits in, and whether it has just arrived. */
export type WallItem = Compliment & { slot: number; fresh: boolean }
