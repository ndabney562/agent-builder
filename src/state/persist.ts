import { z } from 'zod'
import {
  ACCESSORY_IDS, BODY_TYPES, DIRECTNESS, EYE_IDS, HEAD_PART_IDS, JOB_IDS,
  LENGTHS, PATTERN_IDS, TAIL_IDS, TONES,
} from '../core/constants'
import type { Setup } from '../core/types'

export const STORAGE_KEY = 'agentbuilder:v1'

const step = z.number().int().min(1).max(11)

export const SetupSchema = z.object({
  version: z.literal(1),
  step,
  furthestStep: step,
  stage: z.enum(['egg', 'hatchling', 'sprout', 'kid', 'grown', 'ready']),
  app: z.enum(['chatgpt', 'claude', 'gemini']).nullable(),
  body: z.enum(BODY_TYPES).nullable(),
  job: z.enum(JOB_IDS).nullable(),
  name: z.string(),
  personality: z.object({
    tone: z.enum(TONES),
    length: z.enum(LENGTHS),
    directness: z.enum(DIRECTNESS),
  }),
  look: z.object({
    eyes: z.enum(EYE_IDS),
    head: z.enum(HEAD_PART_IDS),
    tail: z.enum(TAIL_IDS),
    pattern: z.enum(PATTERN_IDS),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accessory: z.enum(ACCESSORY_IDS),
  }),
  about: z.partialRecord(z.enum(JOB_IDS), z.record(z.string(), z.string())),
  neverDo: z.string(),
})

export function loadSetup(): { setup: Setup | null; storageOk: boolean } {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { setup: null, storageOk: false }
  }
  if (raw === null) return { setup: null, storageOk: true }
  try {
    const parsed = SetupSchema.safeParse(JSON.parse(raw))
    if (parsed.success) return { setup: parsed.data as Setup, storageOk: true }
  } catch {
    // fall through to removal
  }
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    return { setup: null, storageOk: false }
  }
  return { setup: null, storageOk: true }
}

export function saveSetup(s: Setup): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}

export function eraseAll(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // nothing to do
  }
}
