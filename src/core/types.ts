export type AppId = 'chatgpt' | 'claude' | 'gemini'
export type BodyType = 'blob' | 'robot'
export type Tone = 'playful' | 'middle' | 'serious'
export type Length = 'brief' | 'middle' | 'detailed'
export type Directness = 'gentle' | 'middle' | 'blunt'
export interface Personality {
  tone: Tone
  length: Length
  directness: Directness
}
export type Stage = 'egg' | 'hatchling' | 'sprout' | 'kid' | 'grown' | 'ready'
export type StepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type EyeId = 'round' | 'sleepy' | 'sparkle' | 'dot' | 'wide' | 'visor'
export type HeadPartId = 'round-ears' | 'cat-ears' | 'horns' | 'antenna' | 'double-antenna' | 'leaf'
export type TailId = 'none' | 'curly' | 'zigzag' | 'fluffy' | 'spring'
export type PatternId = 'plain' | 'spots' | 'stripes' | 'belly'
export type AccessoryId =
  | 'none' | 'bow' | 'scarf' | 'glasses' | 'beanie' | 'headphones' | 'backpack' | 'flower' | 'crown'
export interface Look {
  eyes: EyeId
  head: HeadPartId
  tail: TailId
  pattern: PatternId
  color: string // #rrggbb
  accessory: AccessoryId
}
export interface Setup {
  version: 2
  step: StepNumber
  furthestStep: StepNumber
  stage: Stage
  app: AppId | null
  body: BodyType | null
  name: string
  personality: Personality
  look: Look
  neverDo: string
  /** Tapped "It worked!" on this device. Never inferred from reaching the last step. */
  worked: boolean
}
