import { describe, expect, it } from 'vitest'
import type { StepNumber } from '../../src/core/types'
import { TIPS } from '../../src/flow/tips'
import { splitTip } from '../../src/flow/Tip'

const STEPS: StepNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9]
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

describe('tip layout', () => {
  it('shows the first sentence and keeps the rest behind Why?', () => {
    expect(splitTip('One thing. Two things. Three.')).toEqual(['One thing.', 'Two things. Three.'])
    expect(splitTip('Just one.')).toEqual(['Just one.', ''])
  })
  it('every tip has a short first line', () => {
    for (const tip of Object.values(TIPS)) expect(splitTip(tip)[0].length).toBeLessThanOrEqual(80)
  })
})
