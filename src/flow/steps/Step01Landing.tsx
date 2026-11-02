import { track } from '../../analytics/track'
import type { StepProps } from '../Flow'

export function Step01Landing({ onNext }: StepProps) {
  return (
    <section className="step-landing">
      <h2 className="step-title landing-title">Hatch your own AI helper in 10 minutes.</h2>
      <p className="step-lead">Pick an egg, give it a job and a name, then take it home to ChatGPT.</p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          track({ name: 'started' })
          onNext()
        }}
      >
        Start
      </button>
    </section>
  )
}
