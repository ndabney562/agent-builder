import { describe, expect, it } from 'vitest'
import { JOB_IDS, TONES, LENGTHS, DIRECTNESS, BODY_TYPES } from '../../src/core/constants'
import { JOBS, PERSONALITY, COMMON } from '../../src/templates/schema'

const BANNED = /\b(prompt|LLM|system|token|model|AI agent|API)\b/i

describe('job data', () => {
  it.each(JOB_IDS)('%s is complete', (id) => {
    const j = JOBS[id]
    expect(j.id).toBe(id)
    for (const k of ['title', 'cardBlurb', 'prop', 'learnedLine', 'does', 'firstQuestion'] as const) {
      expect(j[k].trim().length).toBeGreaterThan(0)
    }
    expect(j.guardrails.length).toBeGreaterThanOrEqual(1)
    j.guardrails.forEach((g) => expect(g.trim()).not.toBe(''))
    expect(j.aboutQuestions.length).toBeGreaterThanOrEqual(3)
    expect(j.aboutQuestions.length).toBeLessThanOrEqual(6)
    const ids = j.aboutQuestions.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const q of j.aboutQuestions) {
      for (const v of [q.id, q.label, q.question, q.placeholder]) expect(v.trim()).not.toBe('')
      expect(q.id).toMatch(/^[a-z]+(-[a-z]+)*$/)
    }
  })

  it.each(JOB_IDS)('%s user-facing copy uses plain words', (id) => {
    const j = JOBS[id]
    const strings = [j.title, j.cardBlurb, j.prop, j.learnedLine, ...j.aboutQuestions.flatMap((q) => [q.label, q.question, q.placeholder])]
    strings.forEach((s) => expect(s).not.toMatch(BANNED))
  })

  it('props include an article', () => {
    JOB_IDS.forEach((id) => expect(JOBS[id].prop).toMatch(/^(a|an) /))
    expect(JOBS['meal-planner'].prop).toBe('a fork and spoon')
    expect(JOBS['week-planner'].learnedLine).toBe('your schedule')
    expect(JOBS['meal-planner'].aboutQuestions[0].id).toBe('foods-to-avoid')
  })
})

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
    expect(COMMON.universal).toHaveLength(3)
    expect(COMMON.footer).toBe('[{version}]')
    expect(COMMON.firstUserMessage).toBe('Hi {name}! 👋')
  })
})
