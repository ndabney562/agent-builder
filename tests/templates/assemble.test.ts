import { describe, expect, it, vi } from 'vitest'
import { BODY_TYPES, DIRECTNESS, JOB_IDS, LENGTHS, MAX_CHARS, NEVER_DO_MAX, TONES } from '../../src/core/constants'
import { JOBS, PERSONALITY, COMMON } from '../../src/templates/schema'
import { assemble, fill, MAX_NEVER_LINES } from '../../src/templates/assemble'
import { makeSetup } from '../helpers/makeSetup'

const combos = JOB_IDS.flatMap((job) =>
  TONES.flatMap((tone) =>
    LENGTHS.flatMap((length) =>
      DIRECTNESS.map((directness) => ({ job, personality: { tone, length, directness } })),
    ),
  ),
)
it('covers 162 setups', () => expect(combos).toHaveLength(162))

describe.each(combos)('$job $personality.tone/$personality.length/$personality.directness', ({ job, personality }) => {
  it.each(BODY_TYPES)('%s assembles within budget', (body) => {
    const { instructions } = assemble(makeSetup({ job, personality, body }))
    expect(instructions.length).toBeLessThanOrEqual(MAX_CHARS)
    expect(instructions).not.toMatch(/\{[A-Za-z]+\}/)
    for (const g of JOBS[job].guardrails) expect(instructions).toContain(g)
    expect(instructions).toContain('You are an AI and can be wrong')
    expect(instructions).toContain('Always stay in character as Juno.')
    expect(instructions.endsWith('[jobs v1.0]')).toBe(true)
  })
})

function worst(job: (typeof JOB_IDS)[number], body: (typeof BODY_TYPES)[number]) {
  const qs = JOBS[job].aboutQuestions
  const answers = Object.fromEntries(qs.map((q) => [q.id, 'x'.repeat(80)]))
  const setup = makeSetup({
    job,
    body,
    name: 'W'.repeat(20),
    personality: { tone: 'playful', length: 'detailed', directness: 'blunt' },
    about: { [job]: answers },
    neverDo: 'n'.repeat(200),
  })
  return { ...assemble(setup), ids: qs.map((q) => q.id) }
}

describe('named tests', () => {
  const pairs = JOB_IDS.flatMap((job) => BODY_TYPES.map((body) => ({ job, body })))

  it.each(pairs)('worst case stays within budget: $job $body', ({ job, body }) => {
    const { instructions, droppedAnswerIds, ids } = worst(job, body)
    expect(instructions.length).toBeLessThanOrEqual(MAX_CHARS)
    for (const g of JOBS[job].guardrails) expect(instructions).toContain(g)
    for (const u of COMMON.universal) expect(instructions).toContain(u.replace('{name}', 'W'.repeat(20)))
    expect(instructions).toContain('n'.repeat(200))
    expect(instructions.endsWith('[jobs v1.0]')).toBe(true)
    // dropped ids are a suffix of the question list
    expect(droppedAnswerIds).toEqual(ids.slice(ids.length - droppedAnswerIds.length))
    // exactly the dropped ids are absent
    const labels = JOBS[job].aboutQuestions
    for (const q of labels) {
      const present = instructions.includes(`- ${q.label}: `)
      expect(present).toBe(!droppedAnswerIds.includes(q.id))
    }
  })

  it('worst case drops something for at least one job', () => {
    const any = pairs.some(({ job, body }) => worst(job, body).droppedAnswerIds.length > 0)
    expect(any).toBe(true)
  })

  it('fixed parts leave room for never-do', () => {
    for (const job of JOB_IDS) for (const body of BODY_TYPES) {
      const { instructions } = assemble(
        makeSetup({ job, body, name: 'W'.repeat(20), personality: { tone: 'playful', length: 'detailed', directness: 'blunt' } }),
      )
      const bound = MAX_CHARS - (NEVER_DO_MAX + COMMON.labels.neverDo.length + MAX_NEVER_LINES * 3 + 2)
      expect(instructions.length).toBeLessThanOrEqual(bound)
    }
  })

  it('many short never-do lines stay within budget', () => {
    for (const job of JOB_IDS) for (const body of BODY_TYPES) {
      const about = { [job]: Object.fromEntries(JOBS[job].aboutQuestions.map((q) => [q.id, 'x'.repeat(80)])) }
      const { instructions } = assemble(
        makeSetup({ job, body, name: 'W'.repeat(20), about, neverDo: Array(100).fill('n').join('\n'),
          personality: { tone: 'playful', length: 'detailed', directness: 'blunt' } }),
      )
      expect(instructions.length).toBeLessThanOrEqual(MAX_CHARS)
      for (const g of JOBS[job].guardrails) expect(instructions).toContain(g)
      expect(instructions).toContain('Always stay in character as')
      expect(instructions).toContain('- n\n- n\n- n\n- n\n- n n')
      expect(instructions.split('\n- n').length - 1).toBe(5)
    }
  })

  it('throws if instructions cannot fit even with no answers', async () => {
    vi.resetModules()
    vi.doMock('../../src/templates/schema', async () => {
      const real = await vi.importActual<typeof import('../../src/templates/schema')>('../../src/templates/schema')
      const JOBS = structuredClone(real.JOBS)
      JOBS['meal-planner'].does = 'long '.repeat(400)
      return { ...real, JOBS }
    })
    const mod = await import('../../src/templates/assemble')
    expect(() => mod.assemble(makeSetup())).toThrow(/shorten/)
    vi.doUnmock('../../src/templates/schema')
    vi.resetModules()
  })

  it('omits the never-do heading when the user wrote nothing', () => {
    const { instructions } = assemble(makeSetup({ neverDo: '' }))
    expect(instructions).not.toContain(COMMON.labels.neverDo)
    expect(instructions).toContain(COMMON.labels.rules)
  })

  it('block order', () => {
    const job = JOBS['meal-planner']
    const { instructions: t } = assemble(
      makeSetup({ about: { 'meal-planner': { 'foods-to-avoid': 'nuts' } }, neverDo: 'no fish' }),
    )
    const idx = [
      t.indexOf('You are Juno'),
      t.indexOf(job.does),
      t.indexOf(PERSONALITY.tone.middle),
      t.indexOf(COMMON.labels.about),
      t.indexOf(COMMON.labels.neverDo),
      t.indexOf(COMMON.labels.rules),
      t.indexOf('When the user first says hi'),
      t.indexOf('[jobs v1.0]'),
    ]
    expect(idx.every((i) => i >= 0)).toBe(true)
    expect([...idx].sort((a, b) => a - b)).toEqual(idx)
  })

  it("uses only the current job's answers", () => {
    const { instructions } = assemble(
      makeSetup({ job: 'meal-planner', about: { 'study-buddy': { subject: 'ZZQ' } } }),
    )
    expect(instructions).not.toContain('ZZQ')
  })

  it('user braces cannot fake a placeholder', () => {
    const { instructions, firstUserMessage } = assemble(
      makeSetup({ name: '{x}', neverDo: '{name} {version}', about: { 'meal-planner': { 'foods-to-avoid': '{job}' } } }),
    )
    expect(instructions).toContain('You are (x)')
    expect(instructions).not.toMatch(/\{[A-Za-z]+\}/)
    expect(firstUserMessage).toBe('Hi (x)! 👋')
  })

  it('multiline never-do becomes one line per item', () => {
    const { instructions } = assemble(makeSetup({ neverDo: 'one\ntwo\n\nthree' }))
    expect(instructions).toContain('- one\n- two\n- three\n')
  })

  it('personality is one paragraph of three sentences', () => {
    const { instructions } = assemble(makeSetup())
    expect(instructions).toContain(
      `${PERSONALITY.tone.middle} ${PERSONALITY.length.middle} ${PERSONALITY.directness.middle}`,
    )
  })

  it('first user message', () => {
    expect(assemble(makeSetup()).firstUserMessage).toBe('Hi Juno! 👋')
  })

  it('throws when body, job or name is missing', () => {
    expect(() => assemble(makeSetup({ body: null }))).toThrow()
    expect(() => assemble(makeSetup({ job: null }))).toThrow()
    expect(() => assemble(makeSetup({ name: '   ' }))).toThrow()
  })

  it('fill replaces known keys and throws on unknown key', () => {
    expect(fill('Hi {a} {a}', { a: 'b' })).toBe('Hi b b')
    expect(() => fill('Hi {zzz}', { a: 'b' })).toThrow()
  })
})
