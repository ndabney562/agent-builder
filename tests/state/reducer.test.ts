import { describe, expect, it } from 'vitest'
import { advanceStage, reducer } from '../../src/state/reducer'
import { newSetup } from '../../src/core/constants'
import { makeSetup } from '../helpers/makeSetup'

describe('advanceStage', () => {
  it('never goes backward', () => expect(advanceStage('grown', 4)).toBe('grown'))
  it('egg + 3 -> hatchling', () => expect(advanceStage('egg', 3)).toBe('hatchling'))
  it('kid + 10 -> ready', () => expect(advanceStage('kid', 10)).toBe('ready'))
  it('maps steps', () => {
    expect(advanceStage('egg', 4)).toBe('sprout')
    expect(advanceStage('egg', 6)).toBe('kid')
    expect(advanceStage('egg', 8)).toBe('grown')
    expect(advanceStage('egg', 2)).toBe('egg')
  })
})

describe('reducer', () => {
  it('complete step 4 advances to 5 and sprout', () => {
    const s = reducer(makeSetup({ step: 4, furthestStep: 4, stage: 'hatchling' }), { type: 'complete', step: 4 })
    expect(s.step).toBe(5)
    expect(s.furthestStep).toBe(5)
    expect(s.stage).toBe('sprout')
  })
  it('complete keeps furthestStep when going back and re-completing', () => {
    const s = reducer(makeSetup({ step: 4, furthestStep: 9 }), { type: 'complete', step: 4 })
    expect(s.step).toBe(5)
    expect(s.furthestStep).toBe(9)
    expect(s.stage).toBe('grown')
  })
  it('complete on 11 clamps to 11', () => {
    const s = reducer(makeSetup({ step: 11, furthestStep: 11 }), { type: 'complete', step: 11 })
    expect(s.step).toBe(11)
  })
  it('goTo clamps to furthestStep', () => {
    const s = reducer(makeSetup({ step: 5, furthestStep: 5 }), { type: 'goTo', step: 9 })
    expect(s.step).toBe(5)
  })
  it('goTo goes back', () => {
    expect(reducer(makeSetup(), { type: 'goTo', step: 2 }).step).toBe(2)
  })
  it('setJob keeps about for other jobs', () => {
    let s = makeSetup({ job: 'meal-planner' })
    s = reducer(s, { type: 'setAnswer', questionId: 'diet', answer: 'vegan' })
    s = reducer(s, { type: 'setJob', job: 'study-buddy' })
    expect(s.about['meal-planner']?.diet).toBe('vegan')
    s = reducer(s, { type: 'setAnswer', questionId: 'subject', answer: 'math' })
    s = reducer(s, { type: 'setJob', job: 'meal-planner' })
    expect(s.about['meal-planner']?.diet).toBe('vegan')
    expect(s.about['study-buddy']?.subject).toBe('math')
  })
  it('setAnswer is a no-op without a job', () => {
    const s = newSetup()
    expect(reducer(s, { type: 'setAnswer', questionId: 'x', answer: 'y' })).toEqual(s)
  })
  it('setName stores raw input', () => {
    expect(reducer(makeSetup(), { type: 'setName', name: '  {Jo} \n' }).name).toBe('  {Jo} \n')
  })
  it('setters work', () => {
    let s = makeSetup()
    s = reducer(s, { type: 'setApp', app: 'claude' })
    s = reducer(s, { type: 'setBody', body: 'robot' })
    s = reducer(s, { type: 'setPersonality', personality: { tone: 'serious' } })
    s = reducer(s, { type: 'setNeverDo', text: 'no spoilers' })
    expect(s.app).toBe('claude')
    expect(s.body).toBe('robot')
    expect(s.personality).toEqual({ tone: 'serious', length: 'middle', directness: 'middle' })
    expect(s.neverDo).toBe('no spoilers')
  })
  it('setBody gives the robot an antenna and the blob round ears, unless a head part was picked', () => {
    let s = reducer(makeSetup(), { type: 'setBody', body: 'robot' })
    expect(s.look.head).toBe('antenna')
    s = reducer(s, { type: 'setBody', body: 'blob' })
    expect(s.look.head).toBe('round-ears')
    s = reducer(s, { type: 'setLook', look: { head: 'horns' } })
    s = reducer(s, { type: 'setBody', body: 'robot' })
    expect(s.look.head).toBe('horns')
  })
  it('setLook merges and ignores invalid color', () => {
    let s = reducer(makeSetup(), { type: 'setLook', look: { eyes: 'dot', color: '#112233' } })
    expect(s.look.eyes).toBe('dot')
    expect(s.look.color).toBe('#112233')
    s = reducer(s, { type: 'setLook', look: { color: 'red' } })
    expect(s.look.color).toBe('#112233')
  })
  it('reset returns newSetup', () => {
    expect(reducer(makeSetup(), { type: 'reset' })).toEqual(newSetup())
  })
})
