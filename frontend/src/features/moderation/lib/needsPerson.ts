import type { ModerationItem } from '../../../api/generated/model'

/** Waiting for a decision by a person (not one the AI is still looking at). */
export const needsPerson = (item: ModerationItem) => item.status === 'pending' && !item.checking
