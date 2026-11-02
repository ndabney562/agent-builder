import { describe, expect, it } from 'vitest'
import type { StepNumber } from '../../src/core/types'
import { TIPS } from '../../src/flow/tips'

const STEPS: StepNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
const BANNED = /\b(prompt|llm|system|token|model|api)s?\b/i

describe('TIPS', () => {
  it('has a tip for every step', () => {
    for (const n of STEPS) expect(TIPS[n]?.trim().length ?? 0).toBeGreaterThan(0)
  })
  it.each(STEPS)('tip %i is at most 140 characters', (n) => {
    expect(TIPS[n].length).toBeLessThanOrEqual(140)
  })
  it.each(STEPS)('tip %i uses none of the banned words', (n) => {
    expect(TIPS[n]).not.toMatch(BANNED)
    expect(TIPS[n]).not.toMatch(/\bAI agents?\b/i)
  })
})
