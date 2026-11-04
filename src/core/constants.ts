import type {
  AccessoryId, BodyType, Directness, EyeId, HeadPartId, JobId, Length,
  PatternId, Personality, Look, Setup, Stage, TailId, Tone,
} from './types.ts'

export const APP_NAME = 'Agent.Builder'
export const MAX_CHARS = 1500
export const NAME_MAX = 20
export const ANSWER_MAX = 80
export const NEVER_DO_MAX = 200
export const TEMPLATE_VERSION = 'jobs v1.0'

export const JOB_IDS = [
  'message-drafter', 'meal-planner', 'study-buddy', 'week-planner', 'conversation-rehearser', 'workout-planner',
] as const satisfies readonly JobId[]
/** Growth stages in order. Stages never go backward. */
export const STAGE_ORDER = ['egg', 'hatchling', 'sprout', 'kid', 'grown', 'ready'] as const satisfies readonly Stage[]
export const BODY_TYPES = ['blob', 'robot'] as const satisfies readonly BodyType[]
export const TONES = ['playful', 'middle', 'serious'] as const satisfies readonly Tone[]
export const LENGTHS = ['brief', 'middle', 'detailed'] as const satisfies readonly Length[]
export const DIRECTNESS = ['gentle', 'middle', 'blunt'] as const satisfies readonly Directness[]
export const EYE_IDS = ['round', 'sleepy', 'sparkle', 'dot', 'wide', 'visor'] as const satisfies readonly EyeId[]
export const HEAD_PART_IDS = [
  'round-ears', 'cat-ears', 'horns', 'antenna', 'double-antenna', 'leaf',
] as const satisfies readonly HeadPartId[]
export const TAIL_IDS = ['none', 'curly', 'zigzag', 'fluffy', 'spring'] as const satisfies readonly TailId[]
export const PATTERN_IDS = ['plain', 'spots', 'stripes', 'belly'] as const satisfies readonly PatternId[]
export const ACCESSORY_IDS = [
  'none', 'bow', 'scarf', 'glasses', 'beanie', 'headphones', 'backpack', 'flower', 'crown',
] as const satisfies readonly AccessoryId[]

export const DEFAULT_PERSONALITY: Personality = { tone: 'middle', length: 'middle', directness: 'middle' }
export const DEFAULT_LOOK: Look = {
  eyes: 'round', head: 'round-ears', tail: 'none', pattern: 'plain', color: '#FBF6EA', accessory: 'none',
}

/** The head part each body starts with, as on the concept sheet. */
export const DEFAULT_HEAD: Record<BodyType, HeadPartId> = { blob: 'round-ears', robot: 'antenna' }

export function newSetup(): Setup {
  return {
    version: 1,
    step: 1,
    furthestStep: 1,
    stage: 'egg',
    app: null,
    body: null,
    job: null,
    name: '',
    personality: { ...DEFAULT_PERSONALITY },
    look: { ...DEFAULT_LOOK },
    about: {},
    neverDo: '',
  }
}
