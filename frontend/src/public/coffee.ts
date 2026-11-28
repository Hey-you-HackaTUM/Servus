/** Lake Constance holds about 48 km³ of water. */
const LAKE_CONSTANCE_LITRES = 48e12
const CUP_LITRES = 0.2

const MILESTONES = [
  { litres: 2, label: 'a full kettle' },
  { litres: 10, label: 'a bucket' },
  { litres: 50, label: 'a beer keg' },
  { litres: 150, label: 'a bathtub' },
  { litres: 1000, label: 'a whole cubic metre' },
]

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const long = new Intl.NumberFormat('en', { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 0 })

export const formatLitres = (ml: number) => `${number.format(ml / 1000)} L`

export function coffeeFacts(ml: number) {
  const litres = ml / 1000
  const next = MILESTONES.find((m) => litres < m.litres) ?? MILESTONES[MILESTONES.length - 1]
  const missingCups = long.format(Math.ceil((LAKE_CONSTANCE_LITRES - litres) / CUP_LITRES))
  return {
    next,
    progress: Math.min(litres / next.litres, 1),
    lake: `Filling Lake Constance? Only about ${missingCups} cups to go.`,
  }
}
