import type { Quest } from '../mocks/dashboardData'

/** The desk hands a (possibly unsaved) quest to the citizen view through localStorage. */
export const PREVIEW_KEY = 'quest-desk-preview'

export function openCitizenView(quest: Quest) {
  localStorage.setItem(PREVIEW_KEY, JSON.stringify(quest))
  window.open('/s/PREVIEW', '_blank', 'noopener')
}

export function readPreview(): Quest | null {
  try {
    const raw = localStorage.getItem(PREVIEW_KEY)
    return raw ? (JSON.parse(raw) as Quest) : null
  } catch {
    return null
  }
}
