import { describe, expect, it } from 'vitest'
import { assemble } from '../../src/templates/assemble'
import { buildBackup } from '../../src/templates/summary'
import { makeSetup } from '../helpers/makeSetup'

describe('buildBackup', () => {
  const setup = makeSetup({
    name: '  Juno  ',
    body: 'robot',
    job: 'study-buddy',
    personality: { tone: 'playful', length: 'detailed', directness: 'blunt' },
    look: { eyes: 'sleepy', head: 'cat-ears', tail: 'curly', pattern: 'spots', color: '#2f6fe0', accessory: 'crown' },
    about: { 'study-buddy': { subject: 'biology' } },
  })
  const out = assemble(setup)
  const text = buildBackup(setup, out)

  it('contains the full instructions and the first message', () => {
    expect(text).toContain(out.instructions)
    expect(text).toContain(out.firstUserMessage)
  })

  it('puts the instructions and first message under their headings, in order', () => {
    const i = text.indexOf('--- Instructions ---')
    const f = text.indexOf('--- First message ---')
    expect(i).toBeGreaterThan(-1)
    expect(f).toBeGreaterThan(i)
    expect(text.indexOf(out.instructions)).toBeGreaterThan(i)
    expect(text.indexOf(out.firstUserMessage, f)).toBeGreaterThan(f)
  })

  it('lists name, body, job, personality and look in words', () => {
    const head = text.slice(0, text.indexOf('--- Instructions ---'))
    expect(head).toContain('Juno')
    expect(head).not.toContain('  Juno')
    expect(head).toMatch(/Robot/)
    expect(head).toContain('Study buddy')
    expect(head).toContain('Playful')
    expect(head).toContain('Detailed')
    expect(head).toContain('Blunt')
    expect(head).toContain('Sleepy eyes')
    expect(head).toContain('Cat ears')
    expect(head).toContain('Curly tail')
    expect(head).toContain('Spots')
    expect(head).toContain('blue (#2f6fe0)')
    expect(head).toContain('Crown')
  })

  it('is plain text with no placeholders left', () => {
    expect(text).not.toMatch(/\{[A-Za-z]+\}/)
    expect(text).not.toMatch(/undefined|null|\[object/)
  })
})
