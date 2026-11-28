import { formatFull } from '../../lib/format'
import { BATHTUB_LITRES, CUP_HEIGHT_M, CUP_LITRES, EVENT_START, LANDMARKS, MINUTES_PER_CUP } from '../../mocks/hackatumData'
import type { Landmark } from '../../mocks/hackatumData'

/** Coffee counter: one big number, silly comparisons, cups stacked against a Munich landmark, coffees per hour. */
export function CoffeeCounter({ hours }: { hours: number[] }) {
  const total = hours.reduce((s, v) => s + v, 0)
  const litres = total * CUP_LITRES
  const stackM = total * CUP_HEIGHT_M
  const landmark = LANDMARKS.find((l) => l.heightM > stackM) ?? LANDMARKS[LANDMARKS.length - 1]
  const share = Math.min(stackM / landmark.heightM, 1)
  const days = (total * MINUTES_PER_CUP) / 60 / 24

  return (
    <div className="cc">
      <section className="cc-main">
        <span className="sc-kicker">Coffee machine challenge</span>
        <p className="cc-label">Coffees at hackaTUM so far</p>
        <div className="cc-count">
          <div className="cc-number">{formatFull(total)}</div>
          <span key={total} className="cc-plus" aria-hidden="true">
            +1
          </span>
        </div>
        <p className="sc-sub">
          since Friday 18:00 · <strong>+{hours[hours.length - 1]}</strong> this hour
        </p>

        <div className="cc-facts">
          <div className="cc-fact cc-fact--blue">
            <strong>{litres < 10 ? litres.toFixed(1) : formatFull(litres)} Maß</strong>
            <span>of coffee. Oktoberfest, but everyone is awake.</span>
          </div>
          <div className="cc-fact cc-fact--ink">
            <strong>{(litres / BATHTUB_LITRES).toFixed(litres < BATHTUB_LITRES ? 2 : 1)} bathtubs</strong>
            <span>filled to the brim with filter coffee</span>
          </div>
          <div className="cc-fact cc-fact--white">
            <strong>{days.toFixed(1)} days</strong>
            <span>if one person drank them all, one every {MINUTES_PER_CUP} minutes</span>
          </div>
        </div>

        <div className="cc-chart-box">
          <h2>Coffees per hour</h2>
          <HourChart hours={hours} />
        </div>
      </section>

      <section className="cc-side">
        <StackFigure stackM={stackM} landmark={landmark} />
        <p className="cc-caption">
          Stacked up, the cups reach <strong>{Math.round(share * 100)} %</strong> of {landmark.what}.
        </p>
      </section>
    </div>
  )
}

/* ---------------- coffees per hour ---------------- */

function barPath(x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h))
  return `M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h} Z`
}

function HourChart({ hours }: { hours: number[] }) {
  const W = 1040
  const H = 290
  const top = 40
  const base = 250
  const n = hours.length
  const max = Math.max(...hours, 1)
  const band = W / n
  const barW = Math.max(4, band - 3)
  const y = (v: number) => base - (v / max) * (base - top)
  const at = (i: number) => new Date(EVENT_START.getTime() + i * 3_600_000)
  const hourOf = (i: number) => at(i).getHours()
  const label = (i: number) => `${at(i).toLocaleDateString('en', { weekday: 'short' })} ${String(hourOf(i)).padStart(2, '0')}:00`
  const now = n - 1
  // the funniest bar: the busiest 3 AM hour
  const spike = hours.reduce((best, v, i) => (hourOf(i) === 3 && (best < 0 || v > hours[best]) ? i : best), -1)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cc-chart" role="img" aria-label={`Coffees per hour since Friday 18:00, ${n} hours`}>
      {hours.map((v, i) => (
        <path key={i} d={barPath(i * band + (band - barW) / 2, y(v), barW, base - y(v), 4)} className={i === now ? 'is-now' : i === spike ? 'is-spike' : ''}>
          <title>{`${label(i)} · ${v} coffees`}</title>
        </path>
      ))}
      <line x1={0} x2={W} y1={base + 1} y2={base + 1} className="cc-axis" />
      {hours.map((_, i) =>
        hourOf(i) % 12 === 0 ? (
          <g key={`t${i}`}>
            <line x1={i * band} x2={i * band} y1={base + 2} y2={base + 10} className="cc-axis" />
            <text x={i * band + 4} y={H - 10} className="cc-tick">
              {label(i)}
            </text>
          </g>
        ) : null,
      )}
      {spike >= 0 && spike !== now && hours[spike] > 0 && (
        <text x={spike * band + band / 2} y={y(hours[spike]) - 12} textAnchor="middle" className="cc-note">
          3 AM: {hours[spike]} cups
        </text>
      )}
      <text x={now * band + band} y={y(hours[now]) - 12} textAnchor="end" className="cc-note cc-note--now">
        now
      </text>
    </svg>
  )
}

/* ---------------- cups stacked next to a landmark ---------------- */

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

function StackFigure({ stackM, landmark }: { stackM: number; landmark: Landmark }) {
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
