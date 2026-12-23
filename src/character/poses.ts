import type { BodyType, Stage } from '../core/types'

export type Anchor =
  | 'eyes' | 'brows' | 'mouth' | 'head' | 'tail' | 'accessory' | 'badge' | 'nameTag' | 'bubble'
export interface AnchorPoint { x: number; y: number; scale: number }
export interface Pose {
  size: number
  eyesOpen: boolean
  arms: boolean
  /** Still sitting in its cracked shell (just hatched). */
  shell: boolean
  /** Waving hello (ready to go home). */
  wave: boolean
  anchors: Record<Anchor, AnchorPoint>
}
export type PoseStage = Exclude<Stage, 'egg'>

// Full-size anchor positions in the 512x512 canvas, matching the body shapes in parts.tsx.
// Shared parts (eyes, ears, hats) draw around these points, so both bodies keep the face at
// the same height; the robot's sits on its face screen.
const BASE: Record<BodyType, Record<Anchor, [number, number]>> = {
  blob: {
    eyes: [256, 292],
    brows: [256, 254],
    mouth: [256, 338],
    head: [256, 206],
    tail: [384, 418],
    accessory: [256, 300],
    badge: [306, 398],
    nameTag: [256, 452],
    bubble: [392, 146],
  },
  robot: {
    eyes: [256, 286],
    brows: [256, 254],
    mouth: [256, 322],
    head: [256, 186],
    tail: [330, 428],
    accessory: [256, 290],
    badge: [256, 402],
    nameTag: [256, 462],
    bubble: [400, 136],
  },
}

// The creature grows from the ground point, so small stages sit on the floor.
export const GROUND: [number, number] = [256, 460]

function place(body: BodyType, size: number): Record<Anchor, AnchorPoint> {
  const out = {} as Record<Anchor, AnchorPoint>
  for (const key of Object.keys(BASE[body]) as Anchor[]) {
    const [x, y] = BASE[body][key]
    out[key] = {
      x: Math.round(GROUND[0] + (x - GROUND[0]) * size),
      y: Math.round(GROUND[1] + (y - GROUND[1]) * size),
      scale: size,
    }
  }
  return out
}

function stages(body: BodyType): Record<PoseStage, Pose> {
  const pose = (size: number, eyesOpen: boolean, arms: boolean, extra: Partial<Pick<Pose, 'shell' | 'wave'>> = {}): Pose =>
    ({ size, eyesOpen, arms, shell: false, wave: false, ...extra, anchors: place(body, size) })
  return {
    hatchling: pose(0.45, false, false, { shell: true }),
    sprout: pose(0.65, true, false),
    kid: pose(0.85, true, true),
    grown: pose(1, true, true),
    ready: pose(1, true, true, { wave: true }),
  }
}

export const POSES: Record<BodyType, Record<PoseStage, Pose>> = {
  blob: stages('blob'),
  robot: stages('robot'),
}
