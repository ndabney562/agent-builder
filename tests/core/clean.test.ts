import { describe, it, expect } from 'vitest'
import { cleanText } from '../../src/core/clean'
import { newSetup, DEFAULT_LOOK, DEFAULT_PERSONALITY } from '../../src/core/constants'

describe('cleanText', () => {
  it('trims', () => expect(cleanText('  Juno  ', 20)).toBe('Juno'))
  it('collapses spaces', () => expect(cleanText('a   b', 20)).toBe('a b'))
  it('swaps braces', () => expect(cleanText('{name}', 20)).toBe('(name)'))
  it('newlines to spaces', () => expect(cleanText('line1\nline2', 50)).toBe('line1 line2'))
  it('multiline collapses blank lines', () =>
    expect(cleanText('line1\n\n\nline2', 50, { multiline: true })).toBe('line1\nline2'))
  it('removes control chars', () => expect(cleanText('ab\u0007c', 20)).toBe('abc'))
  it('never splits an emoji', () => expect(cleanText('Juno 🐙🐙🐙', 7)).toBe('Juno 🐙'))
  it('keeps ZWJ sequences', () => expect(cleanText('👩‍👩‍👧', 20)).toBe('👩‍👩‍👧'))
  it('blank to empty', () => expect(cleanText('   ', 20)).toBe(''))
  it('respects max', () => {
    for (const s of ['x'.repeat(500), '🐙'.repeat(300)]) expect(cleanText(s, 80).length).toBeLessThanOrEqual(80)
  })
  it('no trailing space after cut', () => expect(cleanText('abcd efgh', 5)).toBe('abcd'))
})

describe('newSetup', () => {
  it('has defaults and fresh copies', () => {
    const a = newSetup(), b = newSetup()
    expect(a).toMatchObject({ version: 2, step: 1, furthestStep: 1, stage: 'egg', app: null, body: null, name: '', neverDo: '' })
    expect(a.look).toEqual(DEFAULT_LOOK)
    expect(a.personality).toEqual(DEFAULT_PERSONALITY)
    expect(a.look).not.toBe(DEFAULT_LOOK)
    expect(a.look).not.toBe(b.look)
    expect(a).not.toHaveProperty('job')
    expect(a).not.toHaveProperty('about')
  })
})
