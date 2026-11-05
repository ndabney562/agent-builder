import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEY, eraseAll, loadSetup, saveSetup } from '../../src/state/persist'
import { makeSetup } from '../helpers/makeSetup'

function memoryStorage() {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  }
}

describe('persist', () => {
  let store: ReturnType<typeof memoryStorage>
  beforeEach(() => {
    store = memoryStorage()
    vi.stubGlobal('localStorage', store)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('round-trips', () => {
    const s = makeSetup({ neverDo: 'x' })
    expect(saveSetup(s)).toBe(true)
    expect(loadSetup()).toEqual({ setup: s, storageOk: true })
  })
  it('empty storage loads null, ok', () => {
    expect(loadSetup()).toEqual({ setup: null, storageOk: true })
  })
  it('throwing getItem -> null, not ok; save false', () => {
    const bad = {
      getItem: () => { throw new Error('no') },
      setItem: () => { throw new Error('no') },
      removeItem: () => { throw new Error('no') },
    }
    vi.stubGlobal('localStorage', bad)
    expect(loadSetup()).toEqual({ setup: null, storageOk: false })
    expect(saveSetup(makeSetup())).toBe(false)
    expect(() => eraseAll()).not.toThrow()
  })
  it.each([
    ['not json', 'not json'],
    ['version 0', JSON.stringify({ version: 0 })],
    ['version 3', JSON.stringify({ ...makeSetup(), version: 3 })],
    ['bad color', JSON.stringify(makeSetup({ look: { ...makeSetup().look, color: 'red' } }))],
    ['bad step', JSON.stringify({ ...makeSetup(), step: 10 })],
    ['v1 bad step', JSON.stringify({ ...makeSetup(), version: 1, step: 12, furthestStep: 12 })],
  ])('invalid (%s) -> null and key removed', (_n, raw) => {
    store.setItem(STORAGE_KEY, raw)
    expect(loadSetup().setup).toBeNull()
    expect(store.getItem(STORAGE_KEY)).toBeNull()
  })
  it('moves a v1 save onto the new steps and drops its job and answers', () => {
    const v1 = { ...makeSetup(), version: 1, step: 8, furthestStep: 10, job: 'meal-planner', about: { 'meal-planner': { diet: 'vegan' } } }
    store.setItem(STORAGE_KEY, JSON.stringify(v1))
    const { setup } = loadSetup()
    expect(setup).toEqual(makeSetup({ step: 7, furthestStep: 8 }))
    expect(setup).not.toHaveProperty('job')
    expect(setup).not.toHaveProperty('about')
  })
  it('a v1 save on the old job step lands on the name step', () => {
    store.setItem(STORAGE_KEY, JSON.stringify({ ...makeSetup(), version: 1, step: 4, furthestStep: 5, job: null, about: {} }))
    expect(loadSetup().setup).toMatchObject({ version: 2, step: 4, furthestStep: 4 })
  })
  it('a v2 save from before "It worked" was remembered loads with worked false', () => {
    const { worked: _w, ...old } = makeSetup()
    store.setItem(STORAGE_KEY, JSON.stringify(old))
    expect(loadSetup().setup).toEqual(makeSetup({ worked: false }))
  })
  it('eraseAll removes the key', () => {
    saveSetup(makeSetup())
    eraseAll()
    expect(store.getItem(STORAGE_KEY)).toBeNull()
  })
})
