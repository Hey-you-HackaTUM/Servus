import L from 'leaflet'
import { iconSvg } from '../../lib/iconPaths'
import type { IconName } from '../../lib/iconPaths'
import type { Category, Quest } from '../../mocks/dashboardData'
import { CATEGORY } from '../../mocks/dashboardData'

// Leaflet markers are plain HTML. All text that comes from data is escaped.
export function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

const RING_R = 19
const RING_C = 2 * Math.PI * RING_R

/** Quest pin: category badge with a progress ring (share of scans that ended in a completed quest). */
export type PinState = 'normal' | 'emph' | 'dim' | 'editing'

export function questIcon(quest: Quest, state: PinState) {
  const emphasized = state === 'emph' || state === 'editing'
  const cat = CATEGORY[quest.category]
  const share = quest.scans > 0 ? quest.completions / quest.scans : 0
  // While a quest is being edited it shows its real colours, even as a draft.
  const inactive = quest.status !== 'live' && state !== 'editing'
  const label =
    state === 'editing'
      ? `<span class="pin-label pin-label--edit"><strong>${escapeHtml(quest.title || 'New quest')}</strong><span>Drag to move</span></span>`
      : emphasized
        ? `<span class="pin-label"><strong>${escapeHtml(quest.title)}</strong><span>${
            inactive ? quest.status : `${Math.round(share * 100)} % of scans completed`
          }</span></span>`
        : ''
  const html = `
    <div class="pin pin--${state} ${inactive ? 'pin--inactive' : ''} ${emphasized ? 'pin--emph' : ''}" style="--c:${cat.color}">
      <svg class="pin-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle class="pin-track" cx="22" cy="22" r="${RING_R}" />
        ${inactive ? '' : `<circle class="pin-progress" cx="22" cy="22" r="${RING_R}" stroke-dasharray="${(share * RING_C).toFixed(1)} ${RING_C.toFixed(1)}" />`}
      </svg>
      <span class="pin-core">${iconSvg(quest.category, 16, inactive ? '#15171E' : '#FFFFFF', 2.3)}</span>
      ${quest.status === 'paused' ? '<span class="pin-badge">II</span>' : ''}
      ${label}
    </div>`
  return L.divIcon({ html, className: 'pin-wrap', iconSize: [44, 44], iconAnchor: [22, 22] })
}

/** Soft glow whose size follows the number of scans at a sticker. */
export function glowIcon(size: number) {
  return L.divIcon({
    html: `<div class="glow" style="--s:${size.toFixed(0)}px"></div>`,
    className: 'glow-wrap',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export const spotIcon = L.divIcon({
  html: '<div class="spot"><span></span></div>',
  className: 'spot-wrap',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

export const blindSpotIcon = L.divIcon({
  html: `<div class="blind">${iconSvg('plus', 14, 'currentColor', 2.4)}</div>`,
  className: 'blind-wrap',
  iconSize: [34, 34],
  iconAnchor: [17, 17],
})

export function openDataIcon(icon: IconName, kind: 'bench' | 'drop') {
  return L.divIcon({
    html: `<div class="od od--${kind}">${iconSvg(icon, 12, 'currentColor', 2.2)}</div>`,
    className: 'od-wrap',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}

export function rippleIcon(_category: Category | null) {
  const color = '#3355B3'
  return L.divIcon({
    html: `<div class="ripple" style="--c:${color}"><i></i><i></i><b>+1</b></div>`,
    className: 'ripple-wrap',
    iconSize: [60, 60],
    iconAnchor: [30, 30],
  })
}

export function bubbleIcon(text: string, place: string, category: Category) {
  const short = text.length > 90 ? `${text.slice(0, 87)}…` : text
  return L.divIcon({
    html: `<div class="bubble" style="--c:${CATEGORY[category].color}">
        <p>${escapeHtml(short)}</p>
        <span>${escapeHtml(place)} · just shared</span>
      </div>`,
    className: 'bubble-wrap',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
}
