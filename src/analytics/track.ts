import { BODY_TYPES, JOB_IDS } from '../core/constants'
import type { BodyType, JobId, StepNumber } from '../core/types'

export const FEEDBACK_REASONS = ['looked-different', 'confusing-step', 'didnt-act-right'] as const
export type FeedbackReason = (typeof FEEDBACK_REASONS)[number]

export type CountEvent =
  | { name: 'started' }
  | { name: 'step-viewed'; step: StepNumber }
  | { name: 'hatched'; body: BodyType }
  | { name: 'job-picked'; job: JobId }
  | { name: 'instructions-copied' }
  | { name: 'it-worked' }
  | { name: 'looks-different' }
  | { name: 'feedback-up' }
  | { name: 'feedback-down'; reason: FeedbackReason }

declare global {
  interface Window {
    goatcounter?: {
      count?: (vars: { path: string; title?: string; event?: boolean }) => void
    }
  }
}

const NO_VALUE_EVENTS: readonly string[] = [
  'started', 'instructions-copied', 'it-worked', 'looks-different', 'feedback-up',
]

function isOneOf(list: readonly string[], v: unknown): v is string {
  return typeof v === 'string' && list.includes(v)
}

/** Whitelist check: returns the counted path, or null if anything is not allowed. */
export function eventPath(e: CountEvent): string | null {
  if (typeof e !== 'object' || e === null) return null
  const rec = e as unknown as Record<string, unknown>
  const keys = Object.keys(rec)
  const name = rec.name
  if (typeof name !== 'string') return null
  if (NO_VALUE_EVENTS.includes(name)) return keys.length === 1 ? name : null
  if (keys.length !== 2) return null
  switch (name) {
    case 'step-viewed': {
      const s = rec.step
      return typeof s === 'number' && Number.isInteger(s) && s >= 1 && s <= 11 ? `${name}/${s}` : null
    }
    case 'hatched':
      return isOneOf(BODY_TYPES, rec.body) ? `${name}/${rec.body}` : null
    case 'job-picked':
      return isOneOf(JOB_IDS, rec.job) ? `${name}/${rec.job}` : null
    case 'feedback-down':
      return isOneOf(FEEDBACK_REASONS, rec.reason) ? `${name}/${rec.reason}` : null
    default:
      return null
  }
}

function code(): string {
  const c: unknown = import.meta.env.VITE_GOATCOUNTER_CODE
  return typeof c === 'string' ? c.trim() : ''
}

// Events counted before GoatCounter's script has loaded wait here (whitelisted paths only),
// then go out in order when it loads. Kept in memory only, and capped.
const QUEUE_MAX = 20
const queue: string[] = []

function counter(): ((vars: { path: string; title?: string; event?: boolean }) => void) | null {
  const count = window.goatcounter?.count
  return typeof count === 'function' ? count : null
}

function flush(): void {
  try {
    const count = counter()
    if (!count) return
    while (queue.length > 0) {
      const path = queue.shift() as string
      count({ path, title: path, event: true })
    }
  } catch {
    // analytics must never break the app
  }
}

export function track(e: CountEvent): void {
  try {
    if (!code()) return
    const path = eventPath(e)
    if (path === null) return
    const count = counter()
    if (!count) {
      if (queue.length < QUEUE_MAX) queue.push(path)
      return
    }
    flush()
    count({ path, title: path, event: true })
  } catch {
    // analytics must never break the app
  }
}

export function initAnalytics(): void {
  try {
    const c = code()
    if (!c) return
    if (document.querySelector('script[src="https://gc.zgo.at/count.js"]')) return
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://gc.zgo.at/count.js'
    s.dataset.goatcounter = `https://${c}.goatcounter.com/count`
    s.dataset.goatcounterSettings = '{"no_onload":true}'
    s.addEventListener('load', flush)
    document.head.appendChild(s)
  } catch {
    // ignore
  }
}
