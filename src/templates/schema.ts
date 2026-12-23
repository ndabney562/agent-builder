import { z } from 'zod'
import { BODY_TYPES, DIRECTNESS, LENGTHS, TONES } from '../core/constants'
import type { BodyType, Directness, Length, Tone } from '../core/types'
import personalityData from './data/personality.json' with { type: 'json' }
import commonData from './data/common.json' with { type: 'json' }

const text = z.string().trim().min(1)

const stops = <T extends readonly [string, ...string[]]>(keys: T) =>
  z.object(Object.fromEntries(keys.map((k) => [k, text])) as Record<T[number], typeof text>)

const personality = z.object({ tone: stops(TONES), length: stops(LENGTHS), directness: stops(DIRECTNESS) })
const common = z.object({
  identity: stops(BODY_TYPES),
  does: text,
  learning: z.array(text).min(1),
  rules: z.array(text).min(1),
  labels: z.object({ learning: text, neverDo: text, rules: text, firstMessage: text }),
  firstMessage: text,
  firstUserMessage: text,
  footer: text,
})

export const PERSONALITY = personality.parse(personalityData) as {
  tone: Record<Tone, string>
  length: Record<Length, string>
  directness: Record<Directness, string>
}
export const COMMON = common.parse(commonData) as Omit<z.infer<typeof common>, 'identity'> & {
  identity: Record<BodyType, string>
}
