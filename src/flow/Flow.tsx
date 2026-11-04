import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { track } from '../analytics/track'
import { Creature } from '../character/Creature'
import { CreatureBoundary } from '../character/CreatureBoundary'
import { describeCreature } from '../character/describe'
import { APP_NAME, STAGE_ORDER } from '../core/constants'
import type { StepNumber } from '../core/types'
import { useSetup } from '../state/SetupContext'
import { ProgressBar } from './ProgressBar'
import { SAVE_BLOCKED_NOTE } from './copy'
import { prefersReducedMotion } from './motion'
import { StageUp } from './StageUp'
import { stageUpLine } from './stageUpLine'
import { STAGE_UP_MS } from './timing'
import { Tip } from './Tip'
import { useStepHistory } from './useStepHistory'
import { Step01Landing } from './steps/Step01Landing'
import { Step02App } from './steps/Step02App'
import { Step03Egg } from './steps/Step03Egg'
import { Step04Job } from './steps/Step04Job'
import { Step05Name } from './steps/Step05Name'
import { Step06Personality } from './steps/Step06Personality'
import { Step07Look } from './steps/Step07Look'
import { Step08About } from './steps/Step08About'
import { Step09Meet } from './steps/Step09Meet'
import { Step10Home } from './steps/Step10Home'
import { Step11FirstChat } from './steps/Step11FirstChat'

// The preview skips the top of the canvas, which only ever holds empty sky.
const PREVIEW_FRAME = '0 96 512 404'

export interface StepProps {
  /** Dispatches `complete` for the current step. */
  onNext: () => void
}

export const STEPS: Record<StepNumber, ComponentType<StepProps>> = {
  1: Step01Landing,
  2: Step02App,
  3: Step03Egg,
  4: Step04Job,
  5: Step05Name,
  6: Step06Personality,
  7: Step07Look,
  8: Step08About,
  9: Step09Meet,
  10: Step10Home,
  11: Step11FirstChat,
}

export function Flow() {
  const { setup, dispatch, storageOk } = useSetup()
  const { step } = setup

  useStepHistory(step, setup.furthestStep, dispatch)

  // Count each step view once (strict mode runs effects twice on mount).
  const lastViewed = useRef<StepNumber | null>(null)
  useEffect(() => {
    if (lastViewed.current === step) return
    lastViewed.current = step
    track({ name: 'step-viewed', step })
  }, [step])

  // Move focus to the new step so screen readers start there (not on first load).
  const mainRef = useRef<HTMLElement>(null)
  const initialStep = useRef(step)
  const moved = useRef(false)
  useEffect(() => {
    if (!moved.current && step === initialStep.current) return
    moved.current = true
    const page = document.scrollingElement ?? document.documentElement
    if (page.scrollTop > 0) {
      if (prefersReducedMotion() || typeof page.scrollTo !== 'function') page.scrollTop = 0
      else page.scrollTo({ top: 0, behavior: 'smooth' })
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [step])

  // Which way the new step glides in: from the right going forward, from the left going back.
  // Set only when the step changes, so typing on a step never restarts its glide.
  const lastStep = useRef(step)
  const dirRef = useRef<'forward' | 'back'>('forward')
  if (step !== lastStep.current) {
    dirRef.current = step < lastStep.current ? 'back' : 'forward'
    lastStep.current = step
  }
  const dir = dirRef.current

  // Stage-up pop: only for a stage reached during this visit.
  const seenStage = useRef(setup.stage)
  const [pop, setPop] = useState<string | null>(null)
  useEffect(() => {
    const now = STAGE_ORDER.indexOf(setup.stage)
    const seen = STAGE_ORDER.indexOf(seenStage.current)
    // Only "Start over and erase" moves the stage back; start counting again from there.
    if (now < seen) seenStage.current = setup.stage
    if (now <= seen) return
    seenStage.current = setup.stage
    setPop(stageUpLine(setup.stage, setup))
  }, [setup])
  useEffect(() => {
    if (pop === null) return
    const t = setTimeout(() => setPop(null), STAGE_UP_MS)
    return () => clearTimeout(t)
  }, [pop])

  const onNext = useCallback(() => dispatch({ type: 'complete', step }), [dispatch, step])

  const Step = STEPS[step]
  const showPreview = step >= 4 || (step === 3 && setup.stage !== 'egg')
  // Like look parts on step 7, the name tag (step 5) and face (step 6) show while they're chosen.
  // Only the preview changes; the saved stage still moves on the reducer's rules.
  const reveal = { nameTag: step === 5 || step === 6, face: step === 6 }

  return (
    <div className="flow">
      <header className="flow-header">
        {step > 1 && (
          <button type="button" className="btn-back" onClick={() => window.history.back()}>
            <span aria-hidden="true">←</span> Back
          </button>
        )}
        <h1 className="app-name">{APP_NAME}</h1>
      </header>
      {/* One region for the creature and its growth, so nothing sits outside a landmark. */}
      <section className="creature-stage" aria-label="Your creature">
        <ProgressBar step={step} stage={setup.stage} />
        {!storageOk && <p className="save-note">{SAVE_BLOCKED_NOTE}</p>}
        {/* The growth message floats over the creature, so it never pushes the question down. */}
        <div className="creature-frame">
          <StageUp line={pop} />
          {showPreview && (
            <div className="creature-preview">
              <CreatureBoundary body={setup.body}>
                <Creature setup={setup} reveal={reveal} frame={PREVIEW_FRAME} />
              </CreatureBoundary>
            </div>
          )}
        </div>
        <p className="visually-hidden" aria-live="polite">
          {step >= 3 ? describeCreature(setup, setup.stage) : ''}
        </p>
      </section>
      <main ref={mainRef} tabIndex={-1} className="step" data-dir={dir}>
        <Step key={step} onNext={onNext} />
      </main>
      <Tip step={step} />
    </div>
  )
}
