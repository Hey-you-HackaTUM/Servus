import type { MemeTemplate } from '../../mocks/dashboardData'
import { MEME_LABEL } from '../../mocks/dashboardData'

// Meme templates as flat illustrations in the pitch style: palette colours, dark-brown outline,
// round joins, no gradients, no photos. The team can swap these for their own drawings (e.g. the Kindl).

const OUTLINE = '#3E2B24'
const YELLOW = '#F2D874'
const BLUE = '#3355B3'
const INK = '#15171E'
const WHITE = '#FFFFFF'

const line = { stroke: OUTLINE, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

export function MemeArt({ template, className }: { template: MemeTemplate; className?: string }) {
  return (
    <svg viewBox="0 0 200 130" className={className} role="img" aria-label={MEME_LABEL[template]}>
      {template === 'frauenkirche' && (
        <>
          <rect width="200" height="130" fill={BLUE} />
          <circle cx="160" cy="30" r="14" fill={YELLOW} {...line} />
          {/* the nave behind, two towers with onion domes in front */}
          <path d="M24 130 V96 L44 84 H156 L176 96 V130" fill={WHITE} {...line} />
          <path d="M62 130 V62 H92 V130" fill={WHITE} {...line} />
          <path d="M108 130 V62 H138 V130" fill={WHITE} {...line} />
          <path d="M60 62 Q60 34 77 30 Q94 34 94 62 Z" fill={YELLOW} {...line} />
          <path d="M106 62 Q106 34 123 30 Q140 34 140 62 Z" fill={YELLOW} {...line} />
          <path d="M77 30 V20 M123 30 V20" {...line} />
          <path d="M70 80 h14 v14 h-14z M116 80 h14 v14 h-14z" fill={BLUE} {...line} />
        </>
      )}
      {template === 'brezn' && (
        <>
          <rect width="200" height="130" fill={YELLOW} />
          {/* a pretzel drawn as one thick loop */}
          <path
            d="M100 104 C60 118 30 92 42 62 C54 32 92 36 100 64 C108 36 146 32 158 62 C170 92 140 118 100 104 C88 92 84 74 100 64 C116 74 112 92 100 104 Z"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={14}
            strokeLinejoin="round"
          />
          <path
            d="M100 104 C60 118 30 92 42 62 C54 32 92 36 100 64 C108 36 146 32 158 62 C170 92 140 118 100 104 C88 92 84 74 100 64 C116 74 112 92 100 104 Z"
            fill="none"
            stroke={WHITE}
            strokeWidth={5}
            strokeDasharray="1 11"
            strokeLinecap="round"
          />
        </>
      )}
      {template === 'ubahn' && (
        <>
          <rect width="200" height="130" fill={WHITE} />
          {/* stairs instead of the escalator */}
          <path d="M20 120 H60 V100 H80 V80 H100 V60 H120 V40 H140" fill="none" {...line} />
          <rect x="138" y="18" width="44" height="44" rx="6" fill={BLUE} {...line} />
          <path d="M150 28 V44 Q150 52 160 52 Q170 52 170 44 V28" fill="none" stroke={WHITE} strokeWidth={6} strokeLinecap="round" />
          <circle cx="58" cy="78" r="8" fill={YELLOW} {...line} />
          <path d="M58 86 V104 M58 92 L48 98 M58 92 L68 86 M58 104 L50 118 M58 104 L68 112" fill="none" {...line} />
        </>
      )}
      {template === 'eisbach' && (
        <>
          <rect width="200" height="130" fill={BLUE} />
          {/* the standing wave and a tiny surfer */}
          <path d="M0 92 C40 70 70 70 100 86 C130 102 160 98 200 78 V130 H0 Z" fill={WHITE} {...line} />
          <path d="M0 108 C40 96 80 100 110 110 C140 120 170 116 200 104" fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
          <path d="M78 74 L124 66" stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" />
          <path d="M78 74 L124 66" stroke={YELLOW} strokeWidth={5} strokeLinecap="round" />
          <circle cx="100" cy="36" r="7" fill={YELLOW} {...line} />
          <path d="M100 43 V56 M100 48 L88 42 M100 48 L112 52 M100 56 L92 68 M100 56 L108 66" fill="none" {...line} />
          <circle cx="34" cy="28" r="3" fill={INK} />
        </>
      )}
    </svg>
  )
}
