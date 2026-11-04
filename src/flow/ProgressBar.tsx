import { STAGE_ORDER } from '../core/constants'
import type { Stage, StepNumber } from '../core/types'

export const TOTAL_STEPS = 11

// Where each growth stage sits on the path: the share of the way through the flow at which
// it's reached (hatchling after step 3, sprout after 4, kid after 6, grown after 8, ready after 10).
const STAGE_AT: Record<Stage, number> = { egg: 0, hatchling: 0.3, sprout: 0.4, kid: 0.6, grown: 0.8, ready: 1 }

/**
 * A growth path instead of a step counter: a line that fills as you go, with a dot for each
 * stage that lights up once the creature reaches it. Screen readers still hear "Step N of 11".
 */
export function ProgressBar({ step, stage }: { step: StepNumber; stage: Stage }) {
  const reached = STAGE_ORDER.indexOf(stage)
  return (
    <div className="progress">
      <p className="visually-hidden">Step {step} of {TOTAL_STEPS}</p>
      <div className="growth-path" aria-hidden="true">
        <div className="growth-fill" style={{ width: `${((step - 1) / (TOTAL_STEPS - 1)) * 100}%` }} />
        {STAGE_ORDER.map((s, i) => (
          <span
            key={s}
            className={`growth-dot${i <= reached ? ' is-reached' : ''}${i === reached ? ' is-current' : ''}`}
            style={{ left: `${STAGE_AT[s] * 100}%` }}
          />
        ))}
      </div>
    </div>
  )
}
