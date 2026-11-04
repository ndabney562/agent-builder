import type { FC, ReactNode } from 'react'
import type {
  AccessoryId, BodyType, Directness, EyeId, HeadPartId, JobId, PatternId, TailId,
} from '../core/types'

// Final art: sticker style (thick dark outlines, flat color). Every part draws around its
// anchor's (0,0) in poses.ts; bodies and arms use full-size canvas coordinates. Ids stay the same.
const INK = '#1f1f26'
const S = { stroke: INK, strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const SCREEN = '#23262f'
const GREY = '#4b5060'
const BLUSH = '#c9b0ef'

const ROBOT_FACE = '#72e4f2'
const CREAM = '#fbf6ea'
// Near-white bodies get this instead of a washed-out grey, as on the concept sheet.
const PALE_ACCENT = '#a9d86e'

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function isLight(hex: string): boolean {
  const [r, g, b] = channels(hex)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.5
}

/** Face features glow light on the robot's face screen; on the blob they're dark, or cream on a dark body. */
export function faceInk(body: BodyType, color: string): string {
  if (body === 'robot') return ROBOT_FACE
  return isLight(color) ? INK : CREAM
}

/** A second shade of the body color for ears, feet, tails and hands: darker on light colors, lighter on dark ones. */
export function accent(hex: string): string {
  const [r, g, b] = channels(hex)
  if (Math.min(r, g, b) > 215) return PALE_ACCENT
  const light = isLight(hex)
  const mix = (c: number) => Math.round(light ? c * 0.72 : c + (255 - c) * 0.4)
  return `#${[r, g, b].map((c) => mix(c).toString(16).padStart(2, '0')).join('')}`
}

/** A line drawn twice, ink under color, so it gets the same outline as the shapes. */
const Outlined: FC<{ d: string; color: string; width: number }> = ({ d, color, width }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={width + 14} />
    <path d={d} stroke={color} strokeWidth={width} />
  </g>
)

// ---- Bodies (drawn in full-size canvas coordinates) ----
const BLOB_PATH = 'M256 192 C346 192 394 254 394 330 C394 404 346 446 256 446 C166 446 118 404 118 330 C118 254 166 192 256 192 Z'

export const BODY_PATH: Record<BodyType, ReactNode> = {
  blob: <path d={BLOB_PATH} />,
  robot: (
    <>
      <rect x="186" y="336" width="140" height="104" rx="34" />
      <rect x="136" y="184" width="240" height="170" rx="76" />
    </>
  ),
}

// Patterns stay on the blob's body and the robot's chest, never over its face screen.
const BODY_CLIP: Record<BodyType, ReactNode> = {
  blob: <path d={BLOB_PATH} />,
  robot: <rect x="186" y="352" width="140" height="88" rx="34" />,
}

export const BodyShape: FC<{ body: BodyType; color: string; clipId: string }> = ({ body, color, clipId }) => {
  const second = accent(color)
  return (
    <g>
      <clipPath id={clipId}>{BODY_CLIP[body]}</clipPath>
      {body === 'blob' ? (
        <g {...S}>
          <ellipse cx="204" cy="446" rx="38" ry="18" fill={second} />
          <ellipse cx="308" cy="446" rx="38" ry="18" fill={second} />
          <path d={BLOB_PATH} fill={color} />
          <g fill={BLUSH} stroke="none">
            <ellipse cx="174" cy="320" rx="18" ry="11" /><ellipse cx="338" cy="320" rx="18" ry="11" />
          </g>
        </g>
      ) : (
        <g {...S}>
          <rect x="198" y="428" width="50" height="30" rx="13" fill={GREY} />
          <rect x="264" y="428" width="50" height="30" rx="13" fill={GREY} />
          <rect x="186" y="336" width="140" height="104" rx="34" fill={color} />
          <rect x="112" y="236" width="34" height="78" rx="15" fill={second} />
          <rect x="366" y="236" width="34" height="78" rx="15" fill={second} />
          <rect x="136" y="184" width="240" height="170" rx="76" fill={color} />
          <rect x="162" y="232" width="188" height="108" rx="52" fill={SCREEN} />
          <rect x="230" y="366" width="52" height="26" rx="9" fill={second} strokeWidth="5" />
        </g>
      )}
    </g>
  )
}

export const PATTERNS: Record<PatternId, FC> = {
  plain: () => null,
  spots: () => (
    <g fill="#ffffff" opacity="0.5">
      <circle cx="196" cy="398" r="15" /><circle cx="318" cy="418" r="12" /><circle cx="306" cy="232" r="10" />
      <circle cx="362" cy="362" r="9" /><circle cx="226" cy="430" r="8" /><circle cx="300" cy="380" r="7" />
    </g>
  ),
  stripes: () => (
    <g fill="none" stroke="#000" strokeWidth="13" opacity="0.14">
      <path d="M100 360 H420" /><path d="M100 394 H420" /><path d="M100 428 H420" />
    </g>
  ),
  belly: () => <ellipse cx="256" cy="398" rx="74" ry="50" fill="#ffffff" opacity="0.55" />,
}

export const Arms: FC<{ body: BodyType; color: string }> = ({ body, color }) => {
  const second = accent(color)
  if (body === 'blob') {
    return (
      <g fill={second} {...S}>
        <ellipse cx="122" cy="366" rx="30" ry="20" transform="rotate(-38 122 366)" />
        <ellipse cx="390" cy="366" rx="30" ry="20" transform="rotate(38 390 366)" />
      </g>
    )
  }
  return (
    <g>
      <Outlined d="M192 366 L154 404" color={GREY} width={20} />
      <Outlined d="M320 366 L358 404" color={GREY} width={20} />
      <g fill={second} {...S}><circle cx="148" cy="412" r="18" /><circle cx="364" cy="412" r="18" /></g>
    </g>
  )
}

// ---- Eyes (ink comes from faceInk) ----
type Inked = FC<{ ink: string }>
export const ClosedEyes: Inked = ({ ink }) => (
  <g fill="none" {...S} stroke={ink}><path d="M-60 -2 Q-42 14 -24 -2" /><path d="M24 -2 Q42 14 60 -2" /></g>
)
export const EYES: Record<EyeId, Inked> = {
  round: ({ ink }) => (
    <g>
      <ellipse cx="-42" rx="13" ry="18" fill={ink} /><ellipse cx="42" rx="13" ry="18" fill={ink} />
      <circle cx="-37" cy="-7" r="4.5" fill="#fff" /><circle cx="47" cy="-7" r="4.5" fill="#fff" />
    </g>
  ),
  sleepy: ({ ink }) => (
    <g fill="none" {...S} stroke={ink}><path d="M-60 4 Q-42 -12 -24 4" /><path d="M24 4 Q42 -12 60 4" /></g>
  ),
  sparkle: ({ ink }) => (
    <g>
      <ellipse cx="-42" rx="18" ry="22" fill={ink} /><ellipse cx="42" rx="18" ry="22" fill={ink} />
      <circle cx="-35" cy="-9" r="7" fill="#fff" /><circle cx="49" cy="-9" r="7" fill="#fff" />
      <circle cx="-48" cy="8" r="3.5" fill="#fff" /><circle cx="36" cy="8" r="3.5" fill="#fff" />
    </g>
  ),
  dot: ({ ink }) => (<g fill={ink}><circle cx="-40" r="9" /><circle cx="40" r="9" /></g>),
  wide: () => (
    <g>
      <ellipse cx="-44" rx="21" ry="25" fill="#fff" {...S} /><ellipse cx="44" rx="21" ry="25" fill="#fff" {...S} />
      <circle cx="-42" cy="2" r="10" fill={INK} /><circle cx="46" cy="2" r="10" fill={INK} />
    </g>
  ),
  visor: () => (
    <g>
      <rect x="-82" y="-26" width="164" height="52" rx="26" fill={SCREEN} {...S} />
      <rect x="-58" y="-7" width="38" height="14" rx="7" fill={ROBOT_FACE} /><rect x="20" y="-7" width="38" height="14" rx="7" fill={ROBOT_FACE} />
    </g>
  ),
}

// ---- Brows and mouth: one variant per directness stop ----
const B = { ...S, strokeWidth: 6 } as const
export const BROWS: Record<Directness, Inked> = {
  gentle: ({ ink }) => (<g fill="none" {...B} stroke={ink}><path d="M-60 6 Q-44 -6 -26 2" /><path d="M26 2 Q44 -6 60 6" /></g>),
  middle: ({ ink }) => (<g fill="none" {...B} stroke={ink}><path d="M-58 0 H-28" /><path d="M28 0 H58" /></g>),
  blunt: ({ ink }) => (<g fill="none" {...B} stroke={ink}><path d="M-60 -8 L-26 6" /><path d="M26 6 L60 -8" /></g>),
}
export const MOUTHS: Record<Directness, Inked> = {
  gentle: ({ ink }) => (
    <g>
      <path d="M-22 -8 Q0 -4 22 -8 Q20 22 0 22 Q-20 22 -22 -8 Z" fill={ink} {...B} stroke={ink} />
      <ellipse cy="13" rx="10" ry="6" fill="#f2899b" />
    </g>
  ),
  middle: ({ ink }) => <path d="M-20 -2 Q0 16 20 -2" fill="none" {...B} stroke={ink} />,
  blunt: ({ ink }) => <path d="M-20 4 H20" fill="none" {...B} stroke={ink} />,
}

// ---- Head parts (anchor sits on top of the head) ----
export const HEADS: Record<HeadPartId, FC<{ color: string }>> = {
  'round-ears': ({ color }) => (
    <g fill={accent(color)} {...S}><circle cx="-72" cy="-2" r="32" /><circle cx="72" cy="-2" r="32" /></g>
  ),
  'cat-ears': ({ color }) => (
    <g fill={accent(color)} {...S}><path d="M-104 16 L-86 -42 L-40 6 Z" /><path d="M104 16 L86 -42 L40 6 Z" /></g>
  ),
  horns: () => (
    <g fill="#f6e8c4" {...S}><path d="M-70 10 Q-98 -20 -62 -46 Q-64 -14 -42 6 Z" /><path d="M70 10 Q98 -20 62 -46 Q64 -14 42 6 Z" /></g>
  ),
  antenna: ({ color }) => (
    <g>
      <Outlined d="M0 6 V-38" color={GREY} width={8} />
      <circle cy="-50" r="16" fill={accent(color)} {...S} />
    </g>
  ),
  'double-antenna': ({ color }) => (
    <g>
      <Outlined d="M-30 6 L-48 -36" color={GREY} width={7} />
      <Outlined d="M30 6 L48 -36" color={GREY} width={7} />
      <circle cx="-52" cy="-48" r="13" fill={accent(color)} {...S} /><circle cx="52" cy="-48" r="13" fill={accent(color)} {...S} />
    </g>
  ),
  leaf: () => (
    <g>
      <Outlined d="M0 6 V-8" color="#5aa84f" width={6} />
      <path d="M0 -8 Q-46 -22 -36 -62 Q12 -54 0 -8 Z" fill="#8fd16b" {...S} />
    </g>
  ),
}

// ---- Tails (anchor at the back of the body, drawn behind it) ----
export const TAILS: Record<TailId, FC<{ color: string }>> = {
  none: () => null,
  curly: ({ color }) => <Outlined d="M-10 0 C40 -10 52 -60 22 -72 C0 -80 -12 -52 10 -48" color={accent(color)} width={14} />,
  zigzag: ({ color }) => <Outlined d="M-14 10 L24 -10 L4 -32 L42 -54 L26 -70" color={accent(color)} width={13} />,
  fluffy: ({ color }) => (
    <g fill={accent(color)} {...S}><circle cx="22" cy="-22" r="30" /><circle cx="44" cy="-2" r="19" /></g>
  ),
  spring: ({ color }) => (
    <g>
      <Outlined d="M-10 6 Q30 -4 2 -16 Q36 -26 6 -38 Q38 -48 12 -60" color={GREY} width={8} />
      <circle cx="14" cy="-66" r="13" fill={accent(color)} {...S} />
    </g>
  ),
}

// ---- Accessories (anchor at eye level; offsets reach the head and neck) ----
export const ACCESSORIES: Record<AccessoryId, FC> = {
  none: () => null,
  bow: () => (<g fill="#ff6fa5" {...S} transform="translate(64 -104)"><path d="M0 0 L-34 -20 V20 Z" /><path d="M0 0 L34 -20 V20 Z" /><circle r="9" /></g>),
  scarf: () => (
    <g fill="#8f63d9" {...S}><rect x="-112" y="58" width="224" height="34" rx="17" /><rect x="34" y="78" width="34" height="66" rx="12" /></g>
  ),
  glasses: () => (
    <g fill="none" {...S}><circle cx="-44" r="31" /><circle cx="44" r="31" /><path d="M-13 0 H13" /></g>
  ),
  beanie: () => (
    <g {...S}><path d="M-86 -78 Q0 -176 86 -78 Z" fill="#4c7be0" /><rect x="-92" y="-88" width="184" height="24" rx="12" fill="#7ea0f0" /><circle cy="-134" r="13" fill="#fff" /></g>
  ),
  headphones: () => (
    <g {...S}>
      <path d="M-106 -20 Q0 -176 106 -20" fill="none" strokeWidth="11" />
      <rect x="-124" y="-32" width="30" height="58" rx="13" fill="#444a57" /><rect x="94" y="-32" width="30" height="58" rx="13" fill="#444a57" />
    </g>
  ),
  backpack: () => (
    <g fill="#c98a3d" {...S}><rect x="-164" y="20" width="58" height="102" rx="20" /><rect x="-155" y="52" width="40" height="30" rx="8" fill="#e6b066" /></g>
  ),
  flower: () => (
    <g transform="translate(-64 -106)" {...S}>
      <g fill="#ffd1e6">{[0, 72, 144, 216, 288].map((r) => <circle key={r} cy="-16" r="11" transform={`rotate(${r})`} />)}</g>
      <circle r="9" fill="#ffd166" />
    </g>
  ),
  crown: () => (
    <g fill="#ffd34d" {...S} transform="translate(0 -98)"><path d="M-48 0 L-52 -46 L-26 -22 L0 -56 L26 -22 L52 -46 L48 0 Z" /></g>
  ),
}

// ---- Job props and badges ----
export const PROPS: Record<JobId, FC> = {
  'message-drafter': () => (<g {...S}><rect x="-30" y="-20" width="60" height="42" rx="6" fill="#fff" /><path d="M-30 -20 L0 6 L30 -20" fill="none" /></g>),
  'meal-planner': () => (<g {...S}><path d="M-14 -34 V30" fill="none" /><path d="M-26 -34 V-12 Q-14 -2 -2 -12 V-34" fill="none" /><ellipse cx="16" cy="-14" rx="10" ry="18" fill="#fff" /><path d="M16 4 V30" fill="none" /></g>),
  'study-buddy': () => (<g {...S}><rect x="-28" y="-30" width="56" height="62" rx="6" fill="#7aa7ff" /><path d="M-16 -16 H16 M-16 -2 H10" fill="none" strokeWidth="5" /></g>),
  'week-planner': () => (<g {...S}><rect x="-30" y="-28" width="60" height="58" rx="6" fill="#fff" /><rect x="-30" y="-28" width="60" height="16" rx="6" fill="#ff7a7a" /><path d="M-14 4 H-6 M6 4 H14 M-14 18 H-6" fill="none" strokeWidth="5" /></g>),
  'conversation-rehearser': () => (<g {...S}><path d="M-32 -26 H26 Q32 -26 32 -20 V6 Q32 12 26 12 H-4 L-22 28 V12 H-32 Q-38 12 -38 6 V-20 Q-38 -26 -32 -26 Z" fill="#fff" /></g>),
  'workout-planner': () => (<g {...S}><path d="M-30 0 H30" fill="none" strokeWidth="9" /><rect x="-40" y="-20" width="16" height="40" rx="5" fill="#555" /><rect x="24" y="-20" width="16" height="40" rx="5" fill="#555" /></g>),
}

const STAR = 'M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8 Z'
export const BADGE: FC = () => (
  <g>
    <g stroke="#ffcc1f" strokeWidth="5" strokeLinecap="round">
      <path d="M-40 -14 L-31 -10" /><path d="M40 -14 L31 -10" /><path d="M-38 16 L-30 12" /><path d="M38 16 L30 12" />
    </g>
    <path d={STAR} fill="#ffd23f" {...S} strokeWidth="5" />
  </g>
)

// ---- Egg ----
export const Egg: FC<{ body: BodyType }> = ({ body }) => (
  <g>
    <ellipse cx="256" cy="320" rx="106" ry="138" fill={CREAM} {...S} />
    {body === 'blob' ? (
      <g fill="#a9d86e" {...S} strokeWidth="5">
        <circle cx="214" cy="360" r="18" /><circle cx="296" cy="294" r="14" /><circle cx="288" cy="404" r="11" /><circle cx="224" cy="252" r="9" />
      </g>
    ) : (
      <g fill="none" stroke="#5fd3e6" strokeWidth="9" strokeLinecap="round">
        <path d="M184 404 Q256 430 328 404" /><path d="M214 236 H298" />
      </g>
    )}
  </g>
)

// ---- Misc ----
export const Bubble: FC = () => (
  <g {...S} strokeWidth="6">
    <path d="M-52 -34 H52 Q64 -34 64 -22 V12 Q64 24 52 24 H-8 L-30 46 V24 H-52 Q-64 24 -64 12 V-22 Q-64 -34 -52 -34 Z" fill="#fff" />
    <g fill={INK} stroke="none"><circle cx="-24" cy="-5" r="5" /><circle cy="-5" r="5" /><circle cx="24" cy="-5" r="5" /></g>
  </g>
)

// Kept below y=110 so they stay inside the cropped preview frame.
export const SPARKLE_SPOTS: Array<[number, number]> = [[70, 150], [440, 230], [60, 270], [452, 130], [96, 112], [330, 112]]
export const Sparkle: FC = () => (
  <path d="M0 -17 L5 -5 L17 0 L5 5 L0 17 L-5 5 L-17 0 L-5 -5 Z" fill="#ffd34d" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
)
