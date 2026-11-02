import { useEffect, useRef } from 'react'
import type { StepNumber } from '../core/types'
import type { Action } from '../state/reducer'

const hashFor = (n: number) => `#step-${n}`

function clampStep(n: number, max: number): StepNumber {
  return Math.max(1, Math.min(n, max, 11)) as StepNumber
}

/** Step number from a `#step-N` hash; a bad or missing hash counts as step 1. */
export function stepFromHash(hash: string): number {
  const m = /^#step-(\d{1,2})$/.exec(hash)
  const n = m ? Number(m[1]) : 1
  return n >= 1 && n <= 11 ? n : 1
}

function entryStep(): number | null {
  const s: unknown = window.history.state
  if (typeof s === 'object' && s !== null && typeof (s as { step?: unknown }).step === 'number') {
    return (s as { step: number }).step
  }
  return null
}

/**
 * Keeps the browser history in step with the flow, so the phone's back button
 * (or swipe-back) walks down the steps instead of leaving the site.
 *
 * - On mount, seeds entries #step-1 … #step-N (skipped if the current entry is
 *   already ours for this step, e.g. after a reload or a strict-mode re-run).
 * - Every step change that did not come from history pushes #step-N.
 * - popstate reads N from the hash and dispatches goTo(N).
 */
export function useStepHistory(step: StepNumber, furthestStep: StepNumber, dispatch: (a: Action) => void) {
  const furthest = useRef(furthestStep)
  useEffect(() => {
    furthest.current = furthestStep
  }, [furthestStep])

  useEffect(() => {
    const onPop = () => {
      const wanted = stepFromHash(window.location.hash)
      const n = clampStep(wanted, furthest.current)
      if (n !== wanted || entryStep() !== n) window.history.replaceState({ step: n }, '', hashFor(n))
      dispatch({ type: 'goTo', step: n })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [dispatch])

  const seeded = useRef(false)
  useEffect(() => {
    const h = window.history
    if (!seeded.current) {
      seeded.current = true
      if (entryStep() === step && window.location.hash === hashFor(step)) return
      h.replaceState({ step: 1 }, '', hashFor(1))
      for (let k = 2; k <= step; k++) h.pushState({ step: k }, '', hashFor(k))
      return
    }
    if (entryStep() !== step) h.pushState({ step }, '', hashFor(step))
  }, [step])
}
