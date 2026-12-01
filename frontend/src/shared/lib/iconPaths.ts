// Line icons (24×24, 2px stroke), drawn by shared/ui/Icon.tsx.

export const ICON_PATHS = {
  pin: 'M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  plus: 'M12 5v14 M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12 M18 6L6 18',
  alert: 'M12 4l9 16H3z M12 10v4 M12 17h.01',
  sparkle: 'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M6 6l2.5 2.5 M15.5 15.5L18 18 M18 6l-2.5 2.5 M8.5 15.5L6 18',
  display: 'M3 5h18v11H3z M8 20h8 M12 16v4',
  qr: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 14h2 M14 18h2v2 M18 18h2v2h-2',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4.2-4.2',
  back: 'M15 5l-7 7 7 7',
  up: 'M6 15l6-6 6 6',
  map: 'M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4z M9 4v13.5 M15 6.5V20',
  locate: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3',
  people: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M21 19v-1a4 4 0 0 0-3-3.9 M15.5 3.2a3.5 3.5 0 0 1 0 6.6',
  text: 'M4 6h16 M4 11h16 M4 16h10',
  poll: 'M5 20V11 M12 20V4 M19 20v-6',
  meme: 'M4 5h16v14H4z M4 15l4.5-4.5 4 4 3-3L20 15 M15.5 9.5h.01',
  external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
  send: 'M4 12l16-8-6 16-3-7z M11 13l9-9',
  coffee: 'M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M16 11h1.5a2.5 2.5 0 0 1 0 5H16 M8 2.5c0 1.5 1 1.5 1 3 M12 2.5c0 1.5 1 1.5 1 3',
  rank: 'M8 21h8 M12 16v5 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4a3 3 0 0 0 3 4 M17 6h3a3 3 0 0 1-3 4',
} as const

export type IconName = keyof typeof ICON_PATHS
