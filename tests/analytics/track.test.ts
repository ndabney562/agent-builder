import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { eventPath, initAnalytics, track, type CountEvent } from '../../src/analytics/track'

const bad = (e: unknown) => eventPath(e as CountEvent)

describe('eventPath', () => {
  it('builds paths for allowed events', () => {
    expect(eventPath({ name: 'job-picked', job: 'meal-planner' })).toBe('job-picked/meal-planner')
    expect(eventPath({ name: 'step-viewed', step: 7 })).toBe('step-viewed/7')
    expect(eventPath({ name: 'hatched', body: 'robot' })).toBe('hatched/robot')
    expect(eventPath({ name: 'feedback-down', reason: 'confusing-step' })).toBe('feedback-down/confusing-step')
    for (const n of ['started', 'instructions-copied', 'it-worked', 'looks-different', 'feedback-up'] as const) {
      expect(eventPath({ name: n })).toBe(n)
    }
  })
  it('accepts steps 1..11 only', () => {
    for (let s = 1; s <= 11; s++) expect(bad({ name: 'step-viewed', step: s })).toBe(`step-viewed/${s}`)
    for (const s of [0, 12, 1.5, -1, '7', NaN, null]) expect(bad({ name: 'step-viewed', step: s })).toBeNull()
  })
  it('rejects free text and unknown events', () => {
    expect(bad({ name: 'job-picked', job: 'Juno' })).toBeNull()
    expect(bad({ name: 'name-entered', text: 'Juno' })).toBeNull()
    expect(bad({ name: 'hatched', body: 'Juno' })).toBeNull()
    expect(bad({ name: 'feedback-down', reason: 'my dog ate it' })).toBeNull()
    expect(bad(null)).toBeNull()
    expect(bad('started')).toBeNull()
  })
  it('rejects extra keys, even on value-less events', () => {
    expect(bad({ name: 'started', text: 'Juno' })).toBeNull()
    expect(bad({ name: 'feedback-up', note: 'x' })).toBeNull()
    expect(bad({ name: 'job-picked', job: 'meal-planner', text: 'Juno' })).toBeNull()
    expect(bad({ name: 'step-viewed', step: 3, name2: 'x' })).toBeNull()
  })
})

describe('track', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    delete window.goatcounter
  })
  it('sends the path to goatcounter', () => {
    vi.stubEnv('VITE_GOATCOUNTER_CODE', 'abc')
    const count = vi.fn()
    window.goatcounter = { count }
    track({ name: 'job-picked', job: 'meal-planner' })
    expect(count).toHaveBeenCalledWith({ path: 'job-picked/meal-planner', title: 'job-picked/meal-planner', event: true })
  })
  it('does not send invalid events', () => {
    vi.stubEnv('VITE_GOATCOUNTER_CODE', 'abc')
    const count = vi.fn()
    window.goatcounter = { count }
    track({ name: 'job-picked', job: 'Juno' } as unknown as CountEvent)
    expect(count).not.toHaveBeenCalled()
  })
  it('does nothing without a code and does not throw', () => {
    vi.stubEnv('VITE_GOATCOUNTER_CODE', '')
    const count = vi.fn()
    window.goatcounter = { count }
    expect(() => track({ name: 'started' })).not.toThrow()
    expect(count).not.toHaveBeenCalled()
  })
  it('does nothing without window.goatcounter', () => {
    vi.stubEnv('VITE_GOATCOUNTER_CODE', 'abc')
    expect(() => track({ name: 'started' })).not.toThrow()
  })
  it('never throws if count throws', () => {
    vi.stubEnv('VITE_GOATCOUNTER_CODE', 'abc')
    window.goatcounter = { count: () => { throw new Error('boom') } }
    expect(() => track({ name: 'started' })).not.toThrow()
  })
})

describe('initAnalytics', () => {
  beforeEach(() => { document.head.innerHTML = '' })
  afterEach(() => vi.unstubAllEnvs())
  it('does nothing without a code', () => {
    vi.stubEnv('VITE_GOATCOUNTER_CODE', '')
    initAnalytics()
    expect(document.querySelector('script[src*="gc.zgo.at"]')).toBeNull()
  })
  // A fresh copy of the module, so events queued by earlier tests don't leak in.
  const fresh = async () => { vi.resetModules(); return import('../../src/analytics/track') }
  it('sends events tracked before the script loads, once, in order, when it loads', async () => {
    const { track, initAnalytics } = await fresh()
    vi.stubEnv('VITE_GOATCOUNTER_CODE', 'abc')
    delete window.goatcounter
    track({ name: 'step-viewed', step: 1 })
    track({ name: 'job-picked', job: 'Juno' } as unknown as CountEvent)
    track({ name: 'started' })
    initAnalytics()
    const count = vi.fn()
    window.goatcounter = { count }
    document.querySelector('script[src="https://gc.zgo.at/count.js"]')?.dispatchEvent(new Event('load'))
    expect(count.mock.calls.map((c) => (c[0] as { path: string }).path)).toEqual(['step-viewed/1', 'started'])
    track({ name: 'it-worked' })
    expect(count).toHaveBeenCalledTimes(3)
    document.querySelector('script[src="https://gc.zgo.at/count.js"]')?.dispatchEvent(new Event('load'))
    expect(count).toHaveBeenCalledTimes(3)
    delete window.goatcounter
  })
  it('keeps nothing when analytics is not set up', async () => {
    const { track, initAnalytics } = await fresh()
    vi.stubEnv('VITE_GOATCOUNTER_CODE', '')
    delete window.goatcounter
    track({ name: 'started' })
    vi.stubEnv('VITE_GOATCOUNTER_CODE', 'abc')
    initAnalytics()
    const count = vi.fn()
    window.goatcounter = { count }
    document.querySelector('script[src="https://gc.zgo.at/count.js"]')?.dispatchEvent(new Event('load'))
    expect(count).not.toHaveBeenCalled()
    delete window.goatcounter
  })
  it('injects the script once', () => {
    vi.stubEnv('VITE_GOATCOUNTER_CODE', 'abc')
    initAnalytics()
    initAnalytics()
    const scripts = document.querySelectorAll('script[src="https://gc.zgo.at/count.js"]')
    expect(scripts).toHaveLength(1)
    const s = scripts[0] as HTMLScriptElement
    expect(s.async).toBe(true)
    expect(s.dataset.goatcounter).toBe('https://abc.goatcounter.com/count')
    expect(s.dataset.goatcounterSettings).toBe('{"no_onload":true}')
  })
})
