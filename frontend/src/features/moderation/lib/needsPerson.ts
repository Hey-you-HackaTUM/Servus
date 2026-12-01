import type { ModerationItemResponse } from '../../../api/generated/model'

/** Waiting for a decision by a person (not one the AI is still looking at). */
export const needsPerson = (item: ModerationItemResponse) => item.status === 'PENDING' && !item.checking
