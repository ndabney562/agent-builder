import type { StepProps } from '../Flow'

/**
 * TEMPORARY placeholder for steps 6–11 until Tasks 8 and 9 replace each entry
 * in STEPS (src/flow/Flow.tsx). Delete this file once no step uses it.
 */
export function ComingNext({ onNext }: StepProps) {
  return (
    <section>
      <h2 className="step-title">Coming next</h2>
      <button type="button" className="btn btn-primary" onClick={onNext}>Next</button>
    </section>
  )
}
