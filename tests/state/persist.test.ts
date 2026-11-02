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
    const s = makeSetup({ about: { 'meal-planner': { diet: 'vegan' } }, neverDo: 'x' })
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
    ['astrologer job', JSON.stringify({ ...makeSetup(), job: 'astrologer' })],
    ['bad color', JSON.stringify(makeSetup({ look: { ...makeSetup().look, color: 'red' } }))],
    ['bad about key', JSON.stringify({ ...makeSetup(), about: { astrologer: { a: 'b' } } })],
    ['bad step', JSON.stringify({ ...makeSetup(), step: 12 })],
  ])('invalid (%s) -> null and key removed', (_n, raw) => {
    store.setItem(STORAGE_KEY, raw)
    expect(loadSetup().setup).toBeNull()
    expect(store.getItem(STORAGE_KEY)).toBeNull()
  })
  it('eraseAll removes the key', () => {
    saveSetup(makeSetup())
    eraseAll()
    expect(store.getItem(STORAGE_KEY)).toBeNull()
  })
})
