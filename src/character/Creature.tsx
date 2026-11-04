import { useId, type CSSProperties, type ReactNode } from 'react'
import { NAME_MAX, STAGE_ORDER } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup, Stage } from '../core/types'
import { describeCreature } from './describe'
import {
  ACCESSORIES, Arms, BADGE, BodyShape, Bubble, BROWS, ClosedEyes, Egg, EYES, faceInk, HEADS, MOUTHS,
  PATTERNS, PROPS, Sparkle, SPARKLE_SPOTS, TAILS,
} from './parts'
import { GROUND, POSES, type Anchor, type Pose } from './poses'

const atLeast = (stage: Stage, min: Stage) => STAGE_ORDER.indexOf(stage) >= STAGE_ORDER.indexOf(min)

const BOUNCE = { playful: '0.8s', middle: '1.4s', serious: '2.4s' } as const
const EYE_SCALE = { playful: 1.15, middle: 1, serious: 0.8 } as const
const BUBBLE_SCALE = { brief: 0.7, middle: 1, detailed: 1.3 } as const

// Growing between stages: the same transform as an inline style lets CSS animate it.
// The attribute stays for renderers that ignore CSS on SVG. `.creature-in` fades in parts
// that appear at a later stage.
const GROW = 'transform 0.6s cubic-bezier(0.3, 1.35, 0.5, 1)'
const grow = (x: number, y: number, s: number) =>
  ({ transform: `translate(${x}px, ${y}px) scale(${s})`, transition: GROW }) as CSSProperties

function At({ pose, anchor, layer, children, appear }: { pose: Pose; anchor: Anchor; layer: string; children: ReactNode; appear?: boolean }) {
  const a = pose.anchors[anchor]
  return (
    <g
      data-layer={layer}
      className={appear ? 'creature-in' : undefined}
      transform={`translate(${a.x} ${a.y}) scale(${a.scale})`}
      style={grow(a.x, a.y, a.scale)}
    >
      {children}
    </g>
  )
}

/** Parts to show before their stage, so a step's choice shows on the creature right away. */
export interface Reveal { nameTag?: boolean; face?: boolean }

/** `thumb` draws a still, cropped close-up for a picker (no bounce, bubble or glow), framing `thumb` (a viewBox). */
/** `frame` crops the full picture (a viewBox), e.g. to drop empty sky above the creature. */
export function Creature({ setup, stage, id, reveal, thumb, frame }: { setup: Setup; stage?: Stage; id?: string; reveal?: Reveal; thumb?: string; frame?: string }) {
  const uid = useId()
  // Test-only: `?breakCreature=1` makes the creature fail so the fallback picture shows.
  // `import.meta.env.DEV` is false in production builds, so this line is removed there.
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('breakCreature') === '1') {
    throw new Error('breakCreature test hook')
  }
  const st = stage ?? setup.stage
  const body = setup.body ?? 'blob'
  const { look, personality } = setup
  const clipId = `${id ?? uid}-clip`.replace(/:/g, '')
  const label = describeCreature(setup, st)
  const style = {
    '--bounce-duration': BOUNCE[personality.tone],
    '--eye-scale': String(EYE_SCALE[personality.tone]),
    '--bubble-scale': String(BUBBLE_SCALE[personality.length]),
  } as CSSProperties
  const root = { id, className: thumb ? 'creature creature-thumb' : 'creature', viewBox: thumb ?? frame ?? '0 0 512 512', role: 'img', 'aria-label': label, 'data-stage': st, style } as const

  if (st === 'egg') {
    return (
      <svg {...root} xmlns="http://www.w3.org/2000/svg">
        <g className="creature-bob" data-layer="body"><Egg body={body} /></g>
      </svg>
    )
  }

  const pose = POSES[body][st]
  const name = cleanText(setup.name, NAME_MAX)
  const job = setup.job
  const answers = job ? Object.values(setup.about[job] ?? {}).filter((v) => v.trim() !== '').length : 0
  const sparkles = atLeast(st, 'grown') ? Math.min(answers, 6) : 0
  const Tail = TAILS[look.tail]
  const Pattern = PATTERNS[look.pattern]
  const Eyes = EYES[look.eyes]
  const Brows = BROWS[personality.directness]
  const Mouth = MOUTHS[personality.directness]
  const Head = HEADS[look.head]
  const Accessory = ACCESSORIES[look.accessory]
  const Prop = job ? PROPS[job] : null
  const ink = faceInk(body, look.color)
  const bodyTransform = `translate(${GROUND[0]} ${GROUND[1]}) scale(${pose.size}) translate(${-GROUND[0]} ${-GROUND[1]})`
  const bodyStyle = { transform: `translate(${GROUND[0]}px, ${GROUND[1]}px) scale(${pose.size}) translate(${-GROUND[0]}px, ${-GROUND[1]}px)`, transition: GROW } as CSSProperties
  const nameW = Math.max(70, name.length * 13 + 24)
  const showFace = atLeast(st, 'kid') || reveal?.face === true
  const showNameTag = atLeast(st, 'kid') || reveal?.nameTag === true

  // The camera zooms in on small stages so a hatchling isn't lost in its frame; at full size it's 1.
  const zoom = 1 / (0.4 + 0.6 * pose.size)
  const camera = { transform: `translate(256px, 480px) scale(${zoom}) translate(-256px, -480px)`, transition: GROW } as CSSProperties

  return (
    <svg {...root} xmlns="http://www.w3.org/2000/svg">
      <g className="creature-camera" transform={`translate(256 480) scale(${zoom}) translate(-256 -480)`} style={camera}>
      <g className="creature-bob">
        {atLeast(st, 'ready') && (
          <g data-layer="glow" className="creature-in">
            <ellipse cx="256" cy="330" rx="190" ry="190" fill="#ffe27a" opacity="0.35" className="creature-glow" />
          </g>
        )}
        <At pose={pose} anchor="tail" layer="tail"><Tail color={look.color} /></At>
        <g data-layer="body" transform={bodyTransform} style={bodyStyle}>
          <BodyShape body={body} color={look.color} clipId={clipId} />
          <g data-layer="pattern" clipPath={`url(#${clipId})`}><Pattern /></g>
        </g>
        <At pose={pose} anchor="eyes" layer="eyes">
          <g className="creature-eyes" style={{ transform: 'scaleY(var(--eye-scale))', transformBox: 'fill-box', transformOrigin: 'center' }}>{pose.eyesOpen ? <Eyes ink={ink} /> : <ClosedEyes ink={ink} />}</g>
        </At>
        {showFace && <At pose={pose} anchor="brows" layer="brows" appear><Brows ink={ink} /></At>}
        {showFace && <At pose={pose} anchor="mouth" layer="mouth" appear><Mouth ink={ink} /></At>}
        <At pose={pose} anchor="head" layer="head"><Head color={look.color} /></At>
        {pose.arms && (
          <g data-layer="arms" className="creature-in" transform={bodyTransform} style={bodyStyle}><Arms body={body} color={look.color} /></g>
        )}
        <At pose={pose} anchor="accessory" layer="accessory" appear><Accessory /></At>
        {Prop && atLeast(st, 'sprout') && <At pose={pose} anchor="prop" layer="prop" appear><Prop /></At>}
        {atLeast(st, 'ready') && <At pose={pose} anchor="badge" layer="badge" appear><BADGE /></At>}
        {name && showNameTag && (
          <At pose={pose} anchor="nameTag" layer="nameTag" appear>
            <rect x={-nameW / 2} y="-18" width={nameW} height="36" rx="10" fill="#fff" stroke="#2b2b3a" strokeWidth="4" />
            <text y="8" textAnchor="middle" fontSize="22" fontWeight="700" fill="#2b2b3a" fontFamily="system-ui, sans-serif">{name}</text>
          </At>
        )}
        {atLeast(st, 'kid') && !thumb && (
          <At pose={pose} anchor="bubble" layer="bubble" appear>
            <g className="creature-bubble" style={{ transform: 'scale(var(--bubble-scale))', transformOrigin: '-30px 46px' }}><Bubble /></g>
          </At>
        )}
        {sparkles > 0 && (
          <g data-layer="sparkles" className="creature-in">
            {SPARKLE_SPOTS.slice(0, sparkles).map(([x, y], i) => (
              <g key={i} data-sparkle="" transform={`translate(${x} ${y})`}><Sparkle /></g>
            ))}
          </g>
        )}
      </g>
      </g>
    </svg>
  )
}
