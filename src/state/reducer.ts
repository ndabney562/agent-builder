import { DEFAULT_HEAD, newSetup, STAGE_ORDER } from '../core/constants'
import type { AppId, BodyType, JobId, Look, Personality, Setup, Stage, StepNumber } from '../core/types'

export type Action =
  | { type: 'goTo'; step: StepNumber }
  | { type: 'complete'; step: StepNumber }
  | { type: 'setApp'; app: AppId }
  | { type: 'setBody'; body: BodyType }
  | { type: 'setJob'; job: JobId }
  | { type: 'setName'; name: string }
  | { type: 'setPersonality'; personality: Partial<Personality> }
  | { type: 'setLook'; look: Partial<Look> }
  | { type: 'setAnswer'; questionId: string; answer: string }
  | { type: 'setNeverDo'; text: string }
  | { type: 'reset' }

const STEP_STAGE: Partial<Record<StepNumber, Stage>> = {
  3: 'hatchling', 4: 'sprout', 6: 'kid', 8: 'grown', 10: 'ready',
}
export const COLOR_RE = /^#[0-9a-fA-F]{6}$/

export function advanceStage(current: Stage, completedStep: StepNumber): Stage {
  const mapped = STEP_STAGE[completedStep]
  if (!mapped) return current
  return STAGE_ORDER.indexOf(mapped) > STAGE_ORDER.indexOf(current) ? mapped : current
}

export function reducer(state: Setup, action: Action): Setup {
  switch (action.type) {
    case 'goTo':
      return { ...state, step: Math.max(1, Math.min(action.step, state.furthestStep)) as StepNumber }
    case 'complete': {
      const next = Math.min(action.step + 1, 11) as StepNumber
      return {
        ...state,
        step: next,
        furthestStep: Math.max(state.furthestStep, next) as StepNumber,
        stage: advanceStage(state.stage, action.step),
      }
    }
    case 'setApp': return { ...state, app: action.app }
    case 'setBody': {
      // Swap in the new body's starting head part, unless the user already picked one.
      const untouched = state.look.head === DEFAULT_HEAD.blob || state.look.head === DEFAULT_HEAD.robot
      const look = untouched ? { ...state.look, head: DEFAULT_HEAD[action.body] } : state.look
      return { ...state, body: action.body, look }
    }
    case 'setJob': return { ...state, job: action.job }
    case 'setName': return { ...state, name: action.name }
    case 'setPersonality': return { ...state, personality: { ...state.personality, ...action.personality } }
    case 'setLook': {
      const look = { ...state.look, ...action.look }
      if (action.look.color !== undefined && !COLOR_RE.test(action.look.color)) look.color = state.look.color
      return { ...state, look }
    }
    case 'setAnswer': {
      if (state.job === null) return state
      const job = state.job
      return { ...state, about: { ...state.about, [job]: { ...state.about[job], [action.questionId]: action.answer } } }
    }
    case 'setNeverDo': return { ...state, neverDo: action.text }
    case 'reset': return newSetup()
  }
}
