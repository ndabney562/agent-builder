import { describe, expect, it } from 'vitest'
import { TONES, LENGTHS, DIRECTNESS, BODY_TYPES } from '../../src/core/constants'
import { PERSONALITY, COMMON } from '../../src/templates/schema'

describe('personality and common data', () => {
  it('has all 9 personality sentences', () => {
    expect(Object.keys(PERSONALITY.tone).sort()).toEqual([...TONES].sort())
    expect(Object.keys(PERSONALITY.length).sort()).toEqual([...LENGTHS].sort())
    expect(Object.keys(PERSONALITY.directness).sort()).toEqual([...DIRECTNESS].sort())
    for (const group of Object.values(PERSONALITY)) {
      for (const s of Object.values(group)) expect(s.length).toBeGreaterThan(0)
    }
  })
  it('common data is complete', () => {
    expect(Object.keys(COMMON.identity).sort()).toEqual([...BODY_TYPES].sort())
    expect(COMMON.learning.length).toBeGreaterThanOrEqual(1)
    expect(COMMON.rules.length).toBeGreaterThanOrEqual(1)
    expect(COMMON.rules.join(' ')).toMatch(/passwords/)
    expect(COMMON.footer).toBe('[{version}]')
    expect(COMMON.firstUserMessage).toBe('Hi {name}! 👋')
  })
})
