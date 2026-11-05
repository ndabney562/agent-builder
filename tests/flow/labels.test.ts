import { describe, expect, it } from 'vitest'
import { newSetup } from '../../src/core/constants'
import { nextLabel } from '../../src/flow/nextLabel'
import { pickedLine, sampleReply } from '../../src/flow/tonePreview'
import { assemble } from '../../src/templates/assemble'
import { makeSetup } from '../helpers/makeSetup'

describe('forward button labels', () => {
  it('say what comes next, with the name', () => {
    expect(nextLabel(4, 'Pip')).toBe('Give it a personality')
    expect(nextLabel(5, 'Pip')).toBe('Dress Pip')
    expect(nextLabel(6, 'Pip')).toBe('Meet Pip')
    expect(nextLabel(7, 'Pip')).toBe('Take Pip home')
    expect(nextLabel(8, 'Pip')).toBe('Say hi to Pip')
  })
  it('still read well with no name', () => {
    expect(nextLabel(5, '  ')).toBe('Pick its look')
    expect(nextLabel(7, '')).toBe('Take your helper home')
  })
})

describe('personality preview', () => {
  it('names the picked spot on each slider', () => {
    expect(pickedLine({ tone: 'playful', length: 'detailed', directness: 'gentle' })).toBe('Playful · detailed answers · gentle')
    expect(pickedLine(newSetup().personality)).toBe('Balanced tone · medium answers · honest')
  })
  it('gives a different sample for every combination', () => {
    const tones = ['playful', 'middle', 'serious'] as const
    const lengths = ['brief', 'middle', 'detailed'] as const
    const dirs = ['gentle', 'middle', 'blunt'] as const
    const all = new Set(tones.flatMap((tone) => lengths.flatMap((length) => dirs.map((directness) => sampleReply({ tone, length, directness })))))
    expect(all.size).toBe(27)
  })
  it('is never part of the copied instructions', () => {
    const s = makeSetup()
    const { instructions } = assemble(s)
    expect(instructions).not.toContain(sampleReply(s.personality))
    expect(instructions).not.toContain('check my email')
  })
})
