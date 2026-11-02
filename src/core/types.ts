export type AppId = 'chatgpt' | 'claude' | 'gemini'
export type BodyType = 'blob' | 'robot'
export type JobId =
  | 'message-drafter'
  | 'meal-planner'
  | 'study-buddy'
  | 'week-planner'
  | 'conversation-rehearser'
  | 'workout-planner'
export type Tone = 'playful' | 'middle' | 'serious'
export type Length = 'brief' | 'middle' | 'detailed'
export type Directness = 'gentle' | 'middle' | 'blunt'
export interface Personality {
  tone: Tone
  length: Length
  directness: Directness
}
export type Stage = 'egg' | 'hatchling' | 'sprout' | 'kid' | 'grown' | 'ready'
export type StepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11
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
  version: 1
  step: StepNumber
  furthestStep: StepNumber
  stage: Stage
  app: AppId | null
  body: BodyType | null
  job: JobId | null
  name: string
  personality: Personality
  look: Look
  about: Partial<Record<JobId, Record<string, string>>>
  neverDo: string
}
