import { STAGE_ORDER, TOTAL_STEPS } from '../core/constants'
import type { Stage, StepNumber } from '../core/types'

export { TOTAL_STEPS }

/** What the creature is up to at each stage, shown under the growth path. */
export const STAGE_LABEL: Record<Stage, string> = {
  egg: 'Waiting to hatch',
  hatchling: 'Just hatched',
  sprout: 'Got its name',
  kid: 'Growing a personality',
  grown: 'All grown up',
  ready: 'Ready to go home',
}

/**
 * A growth path instead of a step counter: one evenly spaced dot per creature stage, and a line
 * that fills up to the stage reached. Stages never go backward, so going Back never shrinks it.
 * Screen readers still hear "Step N of 9".
 */
export function ProgressBar({ step, stage }: { step: StepNumber; stage: Stage }) {
  const reached = STAGE_ORDER.indexOf(stage)
  const last = STAGE_ORDER.length - 1
  return (
    <div className="progress">
      <p className="visually-hidden">Step {step} of {TOTAL_STEPS}</p>
      <div className="growth-path" aria-hidden="true">
        <div className="growth-fill" style={{ width: `${(reached / last) * 100}%` }} />
        {STAGE_ORDER.map((s, i) => (
          <span
            key={s}
            className={`growth-dot${i <= reached ? ' is-reached' : ''}${i === reached ? ' is-current' : ''}`}
            style={{ left: `${(i / last) * 100}%` }}
          />
        ))}
      </div>
      <p className="growth-label" aria-hidden="true">{STAGE_LABEL[stage]}</p>
    </div>
  )
}
