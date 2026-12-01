import type { Landmark } from '../lib/coffeeFacts'
import { formatFull } from '../../../../../shared/lib/format'

type Part = { d: string; cls: string }
const SHAPES: Record<Landmark['id'], { w: number; parts: Part[] }> = {
  frauenkirche: {
    w: 250,
    parts: [
      { d: 'M0 0 V-38 L10 -50 H90 L100 -38 V0 Z', cls: 'lm-body' },
      { d: 'M17 0 V-76 H43 V0 Z', cls: 'lm-body' },
      { d: 'M57 0 V-76 H83 V0 Z', cls: 'lm-body' },
      { d: 'M15 -76 Q15 -92 30 -96 Q45 -92 45 -76 Z', cls: 'lm-dome' },
      { d: 'M55 -76 Q55 -92 70 -96 Q85 -92 85 -76 Z', cls: 'lm-dome' },
      { d: 'M30 -96 V-100 M70 -96 V-100', cls: 'lm-line' },
      { d: 'M25 -62 h10 v7 h-10z M65 -62 h10 v7 h-10z', cls: 'lm-window' },
    ],
  },
  olympiaturm: {
    w: 160,
    parts: [
      { d: 'M43 0 L46.5 -64 H53.5 L57 0 Z', cls: 'lm-body' },
      { d: 'M33 -64 H67 V-68 H33 Z', cls: 'lm-body' },
      { d: 'M26 -68 H74 L68 -74 H32 Z', cls: 'lm-dome' },
      { d: 'M46.5 -74 V-82 H53.5 V-74 Z', cls: 'lm-body' },
      { d: 'M50 -82 V-100', cls: 'lm-line' },
    ],
  },
  zugspitze: {
    w: 300,
    parts: [
      { d: 'M0 0 L26 -50 L38 -42 L58 -96 L76 -58 L86 -66 L100 0 Z', cls: 'lm-rock' },
      { d: 'M49 -76 L58 -96 L67 -78 L61 -82 L55 -76 Z', cls: 'lm-snow' },
      { d: 'M58 -96 V-100 M56.6 -98.7 H59.4', cls: 'lm-line' },
    ],
  },
}

/** The cups stacked next to a landmark (on the big screen and in the narrow column). */
export function StackFigure({ stackM, landmark }: { stackM: number; landmark: Landmark }) {
  const W = 640
  const ground = 740
  const topY = 96
  const pxPerM = (ground - topY) / landmark.heightM
  const stackPx = Math.max(2, Math.min(stackM, landmark.heightM) * pxPerM)
  const stackTop = ground - stackPx
  const col = { x: 220, w: 92 }
  const shape = SHAPES[landmark.id]
  const lx = 600 - shape.w
  const pillY = Math.min(Math.max(stackTop - 34, topY + 30), ground - 80)

  return (
    <svg viewBox={`0 0 ${W} 780`} className="cc-stack" role="img" aria-label={`The cups stacked up: ${Math.round(stackM)} m. ${landmark.name}: ${landmark.heightM} m.`}>
      <defs>
        <pattern id="cup-stack" patternUnits="userSpaceOnUse" x={col.x} y={ground} width={col.w} height={22}>
          <path d="M5 1 H87 L80 21 H12 Z" className="cup" />
          <path d="M9 8 H83 L81 13 H11 Z" className="cup-sleeve" />
        </pattern>
      </defs>

      <g transform={`translate(${lx} ${ground}) scale(${shape.w / 100} ${(ground - topY) / 100})`}>
        {shape.parts.map((p, i) => (
          <path key={i} d={p.d} className={p.cls} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <line x1={col.x - 10} x2={W} y1={topY} y2={topY} className="lm-mark" />
      <text x={W - 4} y={topY - 16} textAnchor="end" className="lm-label">
        {landmark.name} · {formatFull(landmark.heightM)} m
      </text>

      <rect x={col.x} y={stackTop} width={col.w} height={stackPx} fill="url(#cup-stack)" className="cup-column" />
      <path
        d={`M${col.x + 30} ${stackTop - 12} q-8 -12 0 -24 M${col.x + 46} ${stackTop - 10} q-8 -14 0 -30 M${col.x + 62} ${stackTop - 12} q-8 -12 0 -24`}
        className="cup-steam"
      />
      <line x1={196} x2={col.x - 6} y1={stackTop} y2={stackTop} className="lm-mark lm-mark--solid" />
      <g transform={`translate(16 ${pillY})`}>
        <rect width={180} height={68} rx={22} className="stack-pill" />
        <text x={90} y={34} textAnchor="middle" className="stack-pill-num">
          {formatFull(stackM)} m
        </text>
        <text x={90} y={54} textAnchor="middle" className="stack-pill-sub">
          of cups
        </text>
      </g>
      <line x1={0} x2={W} y1={ground} y2={ground} className="lm-ground" />
    </svg>
  )
}
