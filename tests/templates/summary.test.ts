import { describe, expect, it } from 'vitest'
import { JOB_IDS } from '../../src/core/constants'
import { JOBS } from '../../src/templates/schema'
import { summarize } from '../../src/templates/summary'
import { makeSetup } from '../helpers/makeSetup'

const BANNED = /\b(prompt|llm|system|tokens?|model|api|ai agent)\b/i

describe('summarize', () => {
  it('returns 3-5 bullets and never quotes answers', () => {
    const s = makeSetup({ about: { 'meal-planner': { 'foods-to-avoid': 'peanuts' } }, neverDo: 'mention walnuts' })
    const out = summarize(s)
    expect(out.length).toBeGreaterThanOrEqual(3)
    expect(out.length).toBeLessThanOrEqual(5)
    for (const b of out) {
      expect(b).not.toContain('peanuts')
      expect(b).not.toContain('walnuts')
    }
  })

  it('counts answers and reports never-do status', () => {
    const one = summarize(makeSetup({ about: { 'meal-planner': { people: 'two', budget: '  ' } }, neverDo: 'x' }))
    expect(one).toContain('Knows 1 thing about you')
    expect(one).toContain('Will avoid what you listed')
    const none = summarize(makeSetup())
    expect(none).toContain('You can add things about you later')
    expect(none).toContain('No extra don\'ts yet')
    expect(summarize(makeSetup({ about: { 'meal-planner': { people: 'a', budget: 'b' } } }))).toContain('Knows 2 things about you')
  })

  it('describes personality in words', () => {
    const out = summarize(makeSetup({ personality: { tone: 'playful', length: 'detailed', directness: 'blunt' } }))
    expect(out).toContain('Playful, gives detailed answers, and tells it like it is')
  })

  it.each(JOB_IDS)('%s: plain words, no placeholders, no second-person leftovers', (job) => {
    const out = summarize(makeSetup({ job }))
    expect(out.length).toBeGreaterThanOrEqual(3)
    expect(out.length).toBeLessThanOrEqual(5)
    for (const b of out) {
      expect(b).not.toMatch(BANNED)
      expect(b).not.toMatch(/[{}]/)
    }
    expect(out[0]).not.toMatch(/\bthe user\b/i)
    expect(JOBS[job].does.length).toBeGreaterThan(0)
  })

  it('works with no job', () => {
    const out = summarize(makeSetup({ job: null }))
    expect(out.length).toBeGreaterThanOrEqual(3)
  })
})
