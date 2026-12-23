import { describe, expect, it, vi } from 'vitest'
import { BODY_TYPES, DIRECTNESS, LENGTHS, MAX_CHARS, NEVER_DO_MAX, TONES } from '../../src/core/constants'
import { PERSONALITY, COMMON } from '../../src/templates/schema'
import { assemble, fill, MAX_NEVER_LINES } from '../../src/templates/assemble'
import { makeSetup } from '../helpers/makeSetup'

const combos = TONES.flatMap((tone) =>
  LENGTHS.flatMap((length) => DIRECTNESS.map((directness) => ({ personality: { tone, length, directness } }))),
)
it('covers 27 personalities', () => expect(combos).toHaveLength(27))

describe.each(combos)('$personality.tone/$personality.length/$personality.directness', ({ personality }) => {
  it.each(BODY_TYPES)('%s assembles within budget', (body) => {
    const { instructions } = assemble(makeSetup({ personality, body }))
    expect(instructions.length).toBeLessThanOrEqual(MAX_CHARS)
    expect(instructions).not.toMatch(/\{[A-Za-z]+\}/)
    for (const l of COMMON.learning) expect(instructions).toContain(l)
    expect(instructions).toContain('You are an AI and can be wrong')
    expect(instructions).toContain('Stay in character as Juno.')
    expect(instructions.endsWith('[general v2.0]')).toBe(true)
  })
})

const LOUD = { tone: 'playful', length: 'detailed', directness: 'blunt' } as const

describe('named tests', () => {
  it.each(BODY_TYPES)('worst case stays within budget: %s', (body) => {
    const { instructions } = assemble(makeSetup({ body, name: 'W'.repeat(20), personality: LOUD, neverDo: 'n'.repeat(NEVER_DO_MAX) }))
    expect(instructions.length).toBeLessThanOrEqual(MAX_CHARS)
    for (const r of COMMON.rules) expect(instructions).toContain(r.replace('{name}', 'W'.repeat(20)))
    expect(instructions).toContain('n'.repeat(NEVER_DO_MAX))
  })

  it('fixed parts leave room for never-do', () => {
    for (const body of BODY_TYPES) {
      const { instructions } = assemble(makeSetup({ body, name: 'W'.repeat(20), personality: LOUD }))
      const bound = MAX_CHARS - (NEVER_DO_MAX + COMMON.labels.neverDo.length + MAX_NEVER_LINES * 3 + 2)
      expect(instructions.length).toBeLessThanOrEqual(bound)
    }
  })

  it('many short never-do lines stay within budget', () => {
    for (const body of BODY_TYPES) {
      const { instructions } = assemble(
        makeSetup({ body, name: 'W'.repeat(20), neverDo: Array(100).fill('n').join('\n'), personality: LOUD }),
      )
      expect(instructions.length).toBeLessThanOrEqual(MAX_CHARS)
      expect(instructions).toContain('- n\n- n\n- n\n- n\n- n n')
      expect(instructions.split('\n- n').length - 1).toBe(5)
    }
  })

  it('throws if the fixed wording grows past the budget', async () => {
    vi.resetModules()
    vi.doMock('../../src/templates/schema', async () => {
      const real = await vi.importActual<typeof import('../../src/templates/schema')>('../../src/templates/schema')
      return { ...real, COMMON: { ...real.COMMON, does: 'long '.repeat(400) } }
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
    const { instructions: t } = assemble(makeSetup({ neverDo: 'no fish' }))
    const idx = [
      t.indexOf('You are Juno'),
      t.indexOf(COMMON.does),
      t.indexOf(PERSONALITY.tone.middle),
      t.indexOf(COMMON.labels.learning),
      t.indexOf(COMMON.labels.neverDo),
      t.indexOf(COMMON.labels.rules),
      t.indexOf('When the user first says hi'),
      t.indexOf('[general v2.0]'),
    ]
    expect(idx.every((i) => i >= 0)).toBe(true)
    expect([...idx].sort((a, b) => a - b)).toEqual(idx)
  })

  it('is a general assistant that learns about the user, with no job', () => {
    const { instructions } = assemble(makeSetup())
    expect(instructions).toContain("the user's personal assistant")
    expect(instructions).toContain('You start out knowing nothing about the user')
    expect(instructions).toMatch(/ask 2-3 short questions/)
    expect(instructions).not.toMatch(/meal|study|workout/i)
  })

  it('user braces cannot fake a placeholder', () => {
    const { instructions, firstUserMessage } = assemble(makeSetup({ name: '{x}', neverDo: '{name} {version}' }))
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

  it('throws when body or name is missing', () => {
    expect(() => assemble(makeSetup({ body: null }))).toThrow()
    expect(() => assemble(makeSetup({ name: '   ' }))).toThrow()
  })

  it('fill replaces known keys and throws on unknown key', () => {
    expect(fill('Hi {a} {a}', { a: 'b' })).toBe('Hi b b')
    expect(() => fill('Hi {zzz}', { a: 'b' })).toThrow()
  })
})
