import type { BodyType, Stage } from '../core/types'

export type Anchor =
  | 'eyes' | 'brows' | 'mouth' | 'head' | 'tail' | 'accessory' | 'badge' | 'prop' | 'nameTag' | 'bubble'
export interface AnchorPoint { x: number; y: number; scale: number }
export interface Pose {
  size: number
  eyesOpen: boolean
  arms: boolean
  anchors: Record<Anchor, AnchorPoint>
}
export type PoseStage = Exclude<Stage, 'egg'>

// Full-size anchor positions in the 512x512 canvas. Both placeholder bodies share one layout,
// so every part fits both. Final art replaces these numbers and parts.tsx only.
const BASE: Record<Anchor, [number, number]> = {
  eyes: [256, 300],
  brows: [256, 262],
  mouth: [256, 362],
  head: [256, 212],
  tail: [392, 400],
  accessory: [256, 300],
  badge: [190, 410],
  prop: [112, 400],
  nameTag: [256, 440],
  bubble: [385, 150],
}

// The creature grows from the ground point, so small stages sit on the floor.
export const GROUND: [number, number] = [256, 460]

function place(size: number): Record<Anchor, AnchorPoint> {
  const out = {} as Record<Anchor, AnchorPoint>
  for (const key of Object.keys(BASE) as Anchor[]) {
    const [x, y] = BASE[key]
    out[key] = {
      x: Math.round(GROUND[0] + (x - GROUND[0]) * size),
      y: Math.round(GROUND[1] + (y - GROUND[1]) * size),
      scale: size,
    }
  }
  return out
}

function pose(size: number, eyesOpen: boolean, arms: boolean): Pose {
  return { size, eyesOpen, arms, anchors: place(size) }
}

const STAGES: Record<PoseStage, Pose> = {
  hatchling: pose(0.45, false, false),
  sprout: pose(0.65, true, false),
  kid: pose(0.85, true, true),
  grown: pose(1, true, true),
  ready: pose(1, true, true),
}

export const POSES: Record<BodyType, Record<PoseStage, Pose>> = {
  blob: { ...STAGES },
  robot: { ...STAGES },
}

export const EGG_POSES: Record<BodyType, Pose> = {
  blob: pose(1, false, false),
  robot: pose(1, false, false),
}
