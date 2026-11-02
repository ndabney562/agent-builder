import type { StepNumber } from '../core/types'

export const TOTAL_STEPS = 11

export function ProgressBar({ step }: { step: StepNumber }) {
  return (
    <div className="progress">
      <p className="progress-text">Step {step} of {TOTAL_STEPS}</p>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} />
      </div>
    </div>
  )
}
