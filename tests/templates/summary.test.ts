import { describe, expect, it } from 'vitest'
import { summarize } from '../../src/templates/summary'
import { makeSetup } from '../helpers/makeSetup'

const BANNED = /\b(prompt|llm|system|tokens?|model|api|ai agent)\b/i

describe('summarize', () => {
  it('returns 3-5 bullets and never quotes what the user typed', () => {
    const out = summarize(makeSetup({ neverDo: 'mention walnuts' }))
    expect(out.length).toBeGreaterThanOrEqual(3)
    expect(out.length).toBeLessThanOrEqual(5)
    for (const b of out) expect(b).not.toContain('walnuts')
  })

  it('says it helps with anything and learns about you as you chat', () => {
    const out = summarize(makeSetup())
    expect(out[0]).toMatch(/^Helps with anything/)
    expect(out).toContain('Starts out knowing nothing about you, and gets to know you as you chat')
  })

  it('reports never-do status', () => {
    expect(summarize(makeSetup({ neverDo: 'x' }))).toContain('Will avoid what you listed')
    expect(summarize(makeSetup())).toContain("No extra don'ts yet")
  })

  it('describes personality in words', () => {
    const out = summarize(makeSetup({ personality: { tone: 'playful', length: 'detailed', directness: 'blunt' } }))
    expect(out).toContain('Playful, gives detailed answers, and tells it like it is')
  })

  it('uses plain words with no placeholders', () => {
    for (const b of summarize(makeSetup())) {
      expect(b).not.toMatch(BANNED)
      expect(b).not.toMatch(/[{}]/)
    }
  })
})
