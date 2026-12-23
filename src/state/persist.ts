import { z } from 'zod'
import {
  ACCESSORY_IDS, BODY_TYPES, DIRECTNESS, EYE_IDS, HEAD_PART_IDS,
  LENGTHS, PATTERN_IDS, TAIL_IDS, TONES, TOTAL_STEPS,
} from '../core/constants'
import type { Setup } from '../core/types'

export const STORAGE_KEY = 'agentbuilder:v1'

const step = z.number().int().min(1).max(TOTAL_STEPS)

// Fields shared by every saved version; v1 had 11 steps plus a job and answers about the user.
const shared = {
  stage: z.enum(['egg', 'hatchling', 'sprout', 'kid', 'grown', 'ready']),
  app: z.enum(['chatgpt', 'claude', 'gemini']).nullable(),
  body: z.enum(BODY_TYPES).nullable(),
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
  neverDo: z.string(),
  // Added after v2 shipped; older saves have none.
  worked: z.boolean().default(false),
}

export const SetupSchema = z.object({ ...shared, version: z.literal(2), step, furthestStep: step })

const v1Step = z.number().int().min(1).max(11)
const SetupV1Schema = z.object({ ...shared, version: z.literal(1), step: v1Step, furthestStep: v1Step })

// v1 steps → v2 steps. The job (4) and about-you (8) steps are gone; each maps to the step after it.
const V1_TO_V2: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4, 6: 5, 7: 6, 8: 7, 9: 7, 10: 8, 11: 9 }

function parseSaved(data: unknown): Setup | null {
  const v2 = SetupSchema.safeParse(data)
  if (v2.success) return v2.data as Setup
  const v1 = SetupV1Schema.safeParse(data)
  if (!v1.success) return null
  // zod drops v1's job and answers, which the general helper no longer uses.
  return {
    ...v1.data,
    version: 2,
    step: V1_TO_V2[v1.data.step],
    furthestStep: V1_TO_V2[v1.data.furthestStep],
  } as Setup
}

export function loadSetup(): { setup: Setup | null; storageOk: boolean } {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { setup: null, storageOk: false }
  }
  if (raw === null) return { setup: null, storageOk: true }
  try {
    const setup = parseSaved(JSON.parse(raw))
    if (setup) return { setup, storageOk: true }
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
