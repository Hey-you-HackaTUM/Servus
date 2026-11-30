// Fixed facts for the hackaTUM event screen. The live numbers come from the backend.

/* ---------------- coffee counter ---------------- */

// Keep in line with event_start in the backend settings (the first bar of the chart).
export const EVENT_START = new Date('2026-11-27T18:00:00+01:00')

// One cup from the machine: about 0.2 l, about 9.5 cm tall.
export const CUP_LITRES = 0.2
export const CUP_HEIGHT_M = 0.095
export const BATHTUB_LITRES = 150
export const MINUTES_PER_CUP = 10 // "one person drinking them all, one cup every 10 minutes"

/** The silly comparisons: all coffees as Maß (1 l), as bathtubs, and as days for one person drinking them all. */
export function coffeeFacts(cups: number): { litres: number; bathtubs: number; days: number } {
  const litres = cups * CUP_LITRES
  return { litres, bathtubs: litres / BATHTUB_LITRES, days: (cups * MINUTES_PER_CUP) / 60 / 24 }
}

export type Landmark = { id: 'frauenkirche' | 'olympiaturm' | 'zugspitze'; name: string; heightM: number; what: string }
export const LANDMARKS: Landmark[] = [
  { id: 'frauenkirche', name: 'Frauenkirche', heightM: 99, what: 'the Frauenkirche towers' },
  { id: 'olympiaturm', name: 'Olympiaturm', heightM: 291, what: 'the Olympiaturm' },
  { id: 'zugspitze', name: 'Zugspitze', heightM: 2962, what: 'the Zugspitze summit' },
]

/** How high the cups stack up, and the landmark they are measured against (the next one they haven't reached). */
export function cupStack(cups: number): { stackM: number; landmark: Landmark; share: number } {
  const stackM = cups * CUP_HEIGHT_M
  const landmark = LANDMARKS.find((l) => l.heightM > stackM) ?? LANDMARKS[LANDMARKS.length - 1]
  return { stackM, landmark, share: Math.min(stackM / landmark.heightM, 1) }
}
