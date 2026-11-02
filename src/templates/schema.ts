import { z } from 'zod'
import { BODY_TYPES, DIRECTNESS, JOB_IDS, LENGTHS, TONES } from '../core/constants'
import type { BodyType, Directness, JobId, Length, Tone } from '../core/types'
import messageDrafter from './data/jobs/message-drafter.json' with { type: 'json' }
import mealPlanner from './data/jobs/meal-planner.json' with { type: 'json' }
import studyBuddy from './data/jobs/study-buddy.json' with { type: 'json' }
import weekPlanner from './data/jobs/week-planner.json' with { type: 'json' }
import conversationRehearser from './data/jobs/conversation-rehearser.json' with { type: 'json' }
import workoutPlanner from './data/jobs/workout-planner.json' with { type: 'json' }
import personalityData from './data/personality.json' with { type: 'json' }
import commonData from './data/common.json' with { type: 'json' }

const text = z.string().trim().min(1)

const aboutQuestion = z.object({ id: text, label: text, question: text, placeholder: text })
const jobTemplate = z.object({
  id: z.enum(JOB_IDS),
  title: text,
  cardBlurb: text,
  prop: text,
  learnedLine: text,
  does: text,
  firstQuestion: text,
  guardrails: z.array(text).min(1),
  aboutQuestions: z
    .array(aboutQuestion)
    .min(3)
    .max(6)
    .refine((qs) => new Set(qs.map((q) => q.id)).size === qs.length, 'duplicate question ids'),
})

const stops = <T extends readonly [string, ...string[]]>(keys: T) =>
  z.object(Object.fromEntries(keys.map((k) => [k, text])) as Record<T[number], typeof text>)

const personality = z.object({ tone: stops(TONES), length: stops(LENGTHS), directness: stops(DIRECTNESS) })
const common = z.object({
  identity: stops(BODY_TYPES),
  universal: z.array(text).length(3),
  labels: z.object({ about: text, neverDo: text, rules: text, firstMessage: text }),
  firstMessage: text,
  firstUserMessage: text,
  footer: text,
})

export type AboutQuestion = z.infer<typeof aboutQuestion>
export type JobTemplate = z.infer<typeof jobTemplate>

const jobList = [messageDrafter, mealPlanner, studyBuddy, weekPlanner, conversationRehearser, workoutPlanner]
export const JOBS = Object.fromEntries(
  jobList.map((raw) => {
    const j = jobTemplate.parse(raw)
    return [j.id, j]
  }),
) as Record<JobId, JobTemplate>
for (const id of JOB_IDS) if (!JOBS[id]) throw new Error(`Missing job template: ${id}`)

export const PERSONALITY = personality.parse(personalityData) as {
  tone: Record<Tone, string>
  length: Record<Length, string>
  directness: Record<Directness, string>
}
export const COMMON = common.parse(commonData) as Omit<z.infer<typeof common>, 'identity'> & {
  identity: Record<BodyType, string>
}
