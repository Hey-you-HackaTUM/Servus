// Line icons (24×24, 2px stroke). The same path data is used in React and in
// Leaflet marker HTML, so markers and UI share one visual language.

export const ICON_PATHS = {
  kindness: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  move: 'M4 20h4v-4h4v-4h4V8h4V4',
  smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8.5 14.5a4.5 4.5 0 0 0 7 0 M9 9.5h.01 M15 9.5h.01',
  talk: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  bench: 'M4 10h16 M5 14h14 M7 14v5 M17 14v5 M6 10V6h12v4',
  drop: 'M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z',
  pin: 'M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  plus: 'M12 5v14 M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12 M18 6L6 18',
  alert: 'M12 4l9 16H3z M12 10v4 M12 17h.01',
  sparkle: 'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M6 6l2.5 2.5 M15.5 15.5L18 18 M18 6l-2.5 2.5 M8.5 15.5L6 18',
  overview: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  flag: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  inbox: 'M4 13l2.5-8h11l2.5 8 M4 13v6h16v-6 M4 13h5l1 2h4l1-2h5',
  display: 'M3 5h18v11H3z M8 20h8 M12 16v4',
  qr: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 14h2 M14 18h2v2 M18 18h2v2h-2',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4.2-4.2',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  back: 'M15 5l-7 7 7 7',
  expand: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5',
  text: 'M4 6h16 M4 11h16 M4 16h10',
  relay: 'M3 12h13 M12 7l5 5-5 5 M21 5v14',
  poll: 'M5 20V11 M12 20V4 M19 20v-6',
  meme: 'M4 5h16v14H4z M4 15l4.5-4.5 4 4 3-3L20 15 M15.5 9.5h.01',
  external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
  send: 'M4 12l16-8-6 16-3-7z M11 13l9-9',
  report: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  coffee: 'M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M16 11h1.5a2.5 2.5 0 0 1 0 5H16 M8 2.5c0 1.5 1 1.5 1 3 M12 2.5c0 1.5 1 1.5 1 3',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  rank: 'M8 21h8 M12 16v5 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4a3 3 0 0 0 3 4 M17 6h3a3 3 0 0 1-3 4',
  heyyou: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z M12 13s-2.6-1.6-2.6-3.4a1.4 1.4 0 0 1 2.6-.8 1.4 1.4 0 0 1 2.6.8c0 1.8-2.6 3.4-2.6 3.4z',
} as const

export type IconName = keyof typeof ICON_PATHS

export function iconSvg(name: IconName, size: number, color: string, strokeWidth = 2) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON_PATHS[name]}"/></svg>`
}
