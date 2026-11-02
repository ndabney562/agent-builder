import type { FC, ReactNode } from 'react'
import type {
  AccessoryId, BodyType, Directness, EyeId, HeadPartId, JobId, PatternId, TailId,
} from '../core/types'

// Placeholder art. Every part draws around its anchor's (0,0). Final art replaces this file
// and poses.ts only; ids stay the same.
const INK = '#2b2b3a'
const S = { stroke: INK, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

// ---- Bodies (drawn in full-size canvas coordinates) ----
export const BODY_PATH: Record<BodyType, ReactNode> = {
  blob: <path d="M256 205 C340 205 396 262 396 335 C396 410 340 455 256 455 C172 455 116 410 116 335 C116 262 172 205 256 205 Z" />,
  robot: <rect x="156" y="205" width="200" height="250" rx="44" />,
}

export const BodyShape: FC<{ body: BodyType; color: string; clipId: string }> = ({ body, color, clipId }) => (
  <g>
    <clipPath id={clipId}>{BODY_PATH[body]}</clipPath>
    <g fill={color} {...S}>{BODY_PATH[body]}</g>
  </g>
)

export const PATTERNS: Record<PatternId, FC> = {
  plain: () => null,
  spots: () => (
    <g fill="#ffffff" opacity="0.45">
      <circle cx="200" cy="400" r="14" /><circle cx="320" cy="420" r="11" /><circle cx="300" cy="235" r="9" /><circle cx="360" cy="360" r="8" />
    </g>
  ),
  stripes: () => (
    <g fill="none" stroke="#000" strokeWidth="14" opacity="0.15">
      <path d="M100 390 H420" /><path d="M100 425 H420" /><path d="M100 355 H420" />
    </g>
  ),
  belly: () => <ellipse cx="256" cy="395" rx="70" ry="52" fill="#ffffff" opacity="0.5" />,
}

export const Arms: FC<{ body: BodyType; color: string }> = ({ body, color }) => (
  <g fill={color} {...S}>
    {body === 'blob' ? (
      <>
        <ellipse cx="118" cy="375" rx="26" ry="18" transform="rotate(-30 118 375)" />
        <ellipse cx="394" cy="375" rx="26" ry="18" transform="rotate(30 394 375)" />
      </>
    ) : (
      <>
        <rect x="118" y="340" width="36" height="76" rx="16" />
        <rect x="358" y="340" width="36" height="76" rx="16" />
      </>
    )}
  </g>
)

// ---- Eyes ----
export const ClosedEyes: FC = () => (
  <g fill="none" {...S}><path d="M-62 0 Q-42 14 -22 0" /><path d="M22 0 Q42 14 62 0" /></g>
)
export const EYES: Record<EyeId, FC> = {
  round: () => (<g fill={INK}><circle cx="-42" r="15" /><circle cx="42" r="15" /></g>),
  sleepy: () => (
    <g fill="none" {...S}><path d="M-60 -2 Q-42 14 -24 -2" /><path d="M24 -2 Q42 14 60 -2" /></g>
  ),
  sparkle: () => (
    <g>
      <circle cx="-42" r="19" fill={INK} /><circle cx="42" r="19" fill={INK} />
      <circle cx="-36" cy="-7" r="6" fill="#fff" /><circle cx="48" cy="-7" r="6" fill="#fff" />
    </g>
  ),
  dot: () => (<g fill={INK}><circle cx="-40" r="8" /><circle cx="40" r="8" /></g>),
  wide: () => (
    <g>
      <ellipse cx="-44" rx="20" ry="24" fill="#fff" {...S} /><ellipse cx="44" rx="20" ry="24" fill="#fff" {...S} />
      <circle cx="-44" r="9" fill={INK} /><circle cx="44" r="9" fill={INK} />
    </g>
  ),
  visor: () => (
    <g>
      <rect x="-80" y="-24" width="160" height="48" rx="24" fill="#1d2b3a" {...S} />
      <rect x="-56" y="-6" width="36" height="12" rx="6" fill="#7ee0ff" /><rect x="20" y="-6" width="36" height="12" rx="6" fill="#7ee0ff" />
    </g>
  ),
}

// ---- Brows and mouth: one variant per directness stop ----
export const BROWS: Record<Directness, FC> = {
  gentle: () => (<g fill="none" {...S}><path d="M-64 6 Q-44 -8 -22 2" /><path d="M22 2 Q44 -8 64 6" /></g>),
  middle: () => (<g fill="none" {...S}><path d="M-62 0 H-22" /><path d="M22 0 H62" /></g>),
  blunt: () => (<g fill="none" {...S}><path d="M-62 -8 L-22 6" /><path d="M22 6 L62 -8" /></g>),
}
export const MOUTHS: Record<Directness, FC> = {
  gentle: () => <path d="M-30 -4 Q0 26 30 -4" fill="none" {...S} />,
  middle: () => <path d="M-22 0 Q0 12 22 0" fill="none" {...S} />,
  blunt: () => <path d="M-24 4 H24" fill="none" {...S} />,
}

// ---- Head parts (anchor sits on top of the head) ----
export const HEADS: Record<HeadPartId, FC<{ color: string }>> = {
  'round-ears': ({ color }) => (
    <g fill={color} {...S}><circle cx="-70" cy="-4" r="26" /><circle cx="70" cy="-4" r="26" /></g>
  ),
  'cat-ears': ({ color }) => (
    <g fill={color} {...S}><path d="M-100 12 L-84 -40 L-38 4 Z" /><path d="M100 12 L84 -40 L38 4 Z" /></g>
  ),
  horns: () => (
    <g fill="#f4e7c5" {...S}><path d="M-70 8 Q-96 -20 -60 -44 Q-62 -14 -42 4 Z" /><path d="M70 8 Q96 -20 60 -44 Q62 -14 42 4 Z" /></g>
  ),
  antenna: () => (
    <g {...S}><path d="M0 8 V-40" fill="none" /><circle cy="-50" r="12" fill="#ff6b6b" /></g>
  ),
  'double-antenna': () => (
    <g {...S}>
      <path d="M-30 8 L-50 -40" fill="none" /><path d="M30 8 L50 -40" fill="none" />
      <circle cx="-52" cy="-50" r="10" fill="#ffd166" /><circle cx="52" cy="-50" r="10" fill="#ffd166" />
    </g>
  ),
  leaf: () => (
    <g {...S}><path d="M0 8 V-6" fill="none" /><path d="M0 -6 Q-44 -20 -34 -58 Q10 -50 0 -6 Z" fill="#6fcf6f" /></g>
  ),
}

// ---- Tails (anchor at the back of the body, drawn behind it) ----
export const TAILS: Record<TailId, FC<{ color: string }>> = {
  none: () => null,
  curly: ({ color }) => <path d="M0 0 C40 -10 50 -60 20 -70 C0 -78 -10 -50 10 -48" fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" />,
  zigzag: ({ color }) => <path d="M-10 10 L24 -10 L4 -30 L40 -52 L24 -66" fill="none" stroke={color} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />,
  fluffy: ({ color }) => <g fill={color} {...S}><circle cx="20" cy="-20" r="30" /><circle cx="40" cy="-4" r="18" /></g>,
  spring: ({ color }) => <path d="M-6 6 Q30 -4 0 -16 Q34 -26 4 -38 Q36 -48 8 -60" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />,
}

// ---- Accessories (anchor at eye level; offsets reach the head and neck) ----
export const ACCESSORIES: Record<AccessoryId, FC> = {
  none: () => null,
  bow: () => (<g fill="#ff6fa5" {...S} transform="translate(60 -100)"><path d="M0 0 L-34 -20 V20 Z" /><path d="M0 0 L34 -20 V20 Z" /><circle r="9" /></g>),
  scarf: () => (
    <g fill="#e8604c" {...S}><rect x="-110" y="62" width="220" height="30" rx="15" /><rect x="40" y="80" width="30" height="62" rx="12" /></g>
  ),
  glasses: () => (
    <g fill="none" {...S}><circle cx="-44" r="30" /><circle cx="44" r="30" /><path d="M-14 0 H14" /></g>
  ),
  beanie: () => (
    <g {...S}><path d="M-84 -76 Q0 -170 84 -76 Z" fill="#4c7be0" /><rect x="-90" y="-84" width="180" height="22" rx="11" fill="#7ea0f0" /><circle cy="-130" r="12" fill="#fff" /></g>
  ),
  headphones: () => (
    <g fill="none" {...S}><path d="M-104 -20 Q0 -170 104 -20" strokeWidth="9" /><rect x="-120" y="-30" width="28" height="56" rx="12" fill="#444" /><rect x="92" y="-30" width="28" height="56" rx="12" fill="#444" /></g>
  ),
  backpack: () => (
    <g fill="#c98a3d" {...S}><rect x="-160" y="20" width="56" height="100" rx="20" /><rect x="-152" y="50" width="40" height="30" rx="8" fill="#e0aa5e" /></g>
  ),
  flower: () => (
    <g transform="translate(-62 -104)" {...S}>
      <g fill="#ffd1e6">{[0, 72, 144, 216, 288].map((r) => <circle key={r} cy="-16" r="11" transform={`rotate(${r})`} />)}</g>
      <circle r="9" fill="#ffd166" />
    </g>
  ),
  crown: () => (
    <g fill="#ffd34d" {...S} transform="translate(0 -92)"><path d="M-48 0 L-52 -46 L-26 -22 L0 -56 L26 -22 L52 -46 L48 0 Z" /></g>
  ),
}

// ---- Job props and badges ----
export const PROPS: Record<JobId, FC> = {
  'message-drafter': () => (<g {...S}><rect x="-30" y="-20" width="60" height="42" rx="6" fill="#fff" /><path d="M-30 -20 L0 6 L30 -20" fill="none" /></g>),
  'meal-planner': () => (<g {...S}><path d="M-14 -34 V30" fill="none" /><path d="M-26 -34 V-12 Q-14 -2 -2 -12 V-34" fill="none" /><ellipse cx="16" cy="-14" rx="10" ry="18" fill="#fff" /><path d="M16 4 V30" fill="none" /></g>),
  'study-buddy': () => (<g {...S}><rect x="-28" y="-30" width="56" height="62" rx="6" fill="#7aa7ff" /><path d="M-16 -16 H16 M-16 -2 H10" fill="none" /></g>),
  'week-planner': () => (<g {...S}><rect x="-30" y="-28" width="60" height="58" rx="6" fill="#fff" /><rect x="-30" y="-28" width="60" height="16" rx="6" fill="#ff7a7a" /><path d="M-14 4 H-6 M6 4 H14 M-14 18 H-6" fill="none" /></g>),
  'conversation-rehearser': () => (<g {...S}><path d="M-32 -26 H26 Q32 -26 32 -20 V6 Q32 12 26 12 H-4 L-22 28 V12 H-32 Q-38 12 -38 6 V-20 Q-38 -26 -32 -26 Z" fill="#fff" /></g>),
  'workout-planner': () => (<g {...S}><path d="M-30 0 H30" fill="none" strokeWidth="9" /><rect x="-40" y="-20" width="16" height="40" rx="5" fill="#555" /><rect x="24" y="-20" width="16" height="40" rx="5" fill="#555" /></g>),
}

export const BADGE: FC = () => (
  <g {...S}><circle r="24" fill="#ffd34d" /><path d="M0 -12 L4 -3 L14 -2 L7 5 L9 14 L0 9 L-9 14 L-7 5 L-14 -2 L-4 -3 Z" fill="#fff6c9" strokeWidth="2" /></g>
)

// ---- Egg ----
export const Egg: FC<{ body: BodyType }> = ({ body }) => (
  <g>
    <ellipse cx="256" cy="320" rx="104" ry="136" fill="#fff7e6" {...S} />
    {body === 'blob' ? (
      <g fill="#9fd9c3" opacity="0.8"><circle cx="220" cy="360" r="16" /><circle cx="290" cy="300" r="12" /><circle cx="280" cy="400" r="9" /></g>
    ) : (
      <g fill="none" {...S}><path d="M154 330 H358" /><circle cx="190" cy="270" r="6" fill={INK} /><circle cx="322" cy="270" r="6" fill={INK} /></g>
    )}
  </g>
)

// ---- Misc ----
export const Bubble: FC = () => (
  <g {...S}>
    <path d="M-52 -34 H52 Q64 -34 64 -22 V12 Q64 24 52 24 H-8 L-30 46 V24 H-52 Q-64 24 -64 12 V-22 Q-64 -34 -52 -34 Z" fill="#fff" />
    <g fill={INK} stroke="none"><circle cx="-24" cy="-5" r="5" /><circle cy="-5" r="5" /><circle cx="24" cy="-5" r="5" /></g>
  </g>
)

export const SPARKLE_SPOTS: Array<[number, number]> = [[70, 150], [440, 230], [60, 270], [450, 110], [90, 60], [400, 40]]
export const Sparkle: FC = () => (
  <path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" fill="#ffd34d" stroke="#e0a800" strokeWidth="2" />
)
