import { describe, expect, it } from 'vitest'
import { DEFAULT_LOOK, newSetup } from '../../src/core/constants'
import { colorName } from '../../src/character/colorName'
import { describeCreature } from '../../src/character/describe'
import { POSES } from '../../src/character/poses'
import { makeSetup } from '../helpers/makeSetup'

describe('describeCreature', () => {
  it('describes a grown creature', () => {
    const s = makeSetup({
      look: { ...DEFAULT_LOOK, color: '#2E8B57', eyes: 'sleepy', head: 'cat-ears', tail: 'curly', accessory: 'scarf' },
    })
    expect(describeCreature(s, 'grown')).toBe(
      'A green blob with sleepy eyes, cat ears and a curly tail, wearing a scarf. It holds a fork and spoon. Its name tag says Juno.',
    )
  })
  it('describes an egg', () => {
    expect(describeCreature({ ...newSetup(), body: 'robot' }, 'egg')).toBe('A robot egg, waiting to hatch.')
  })
  it('describes a hatchling with closed eyes and its look parts', () => {
    expect(describeCreature(makeSetup(), 'hatchling')).toBe('A small white blob with its eyes closed and round ears.')
    const s = makeSetup({ look: { ...DEFAULT_LOOK, tail: 'curly', accessory: 'scarf', pattern: 'spots' } })
    expect(describeCreature(s, 'hatchling')).toBe(
      'A small white blob with its eyes closed, round ears and a curly tail, wearing a scarf. It has spots.',
    )
  })
  it('omits tail, accessory, prop and name when not visible or empty', () => {
    const s = makeSetup({ name: '   ', look: { ...DEFAULT_LOOK, head: 'double-antenna' } })
    expect(describeCreature(s, 'kid')).toBe('A white blob with round eyes and two antennae. It holds a fork and spoon.')
    expect(describeCreature(makeSetup(), 'sprout')).not.toContain('name tag')
  })
})

describe('colorName', () => {
  it('names colors', () => {
    expect(colorName('#7FC8A9')).toBe('teal')
    expect(colorName('#2E8B57')).toBe('green')
    expect(colorName('#FF0000')).toBe('red')
    expect(colorName('#FFFFFF')).toBe('white')
    expect(colorName('#000000')).toBe('black')
  })
})

describe('POSES', () => {
  it('has all anchors inside the canvas', () => {
    for (const body of Object.values(POSES))
      for (const pose of Object.values(body)) {
        expect(Object.keys(pose.anchors)).toHaveLength(10)
        for (const a of Object.values(pose.anchors)) {
          expect(a.x).toBeGreaterThanOrEqual(0)
          expect(a.x).toBeLessThanOrEqual(512)
          expect(a.y).toBeGreaterThanOrEqual(0)
          expect(a.y).toBeLessThanOrEqual(512)
        }
      }
    expect(Object.values(POSES).flatMap((b) => Object.keys(b))).toHaveLength(10)
  })
})
