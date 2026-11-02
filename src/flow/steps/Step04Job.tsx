import { track } from '../../analytics/track'
import { JOB_IDS } from '../../core/constants'
import type { JobId } from '../../core/types'
import { useSetup } from '../../state/SetupContext'
import { JOBS } from '../../templates/schema'
import type { StepProps } from '../Flow'

export function Step04Job({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()

  function pick(job: JobId) {
    dispatch({ type: 'setJob', job })
    track({ name: 'job-picked', job })
    onNext()
  }

  return (
    <section>
      <h2 className="step-title">Pick its job</h2>
      <div className="card-list">
        {JOB_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="card"
            aria-pressed={setup.job === id}
            onClick={() => pick(id)}
          >
            <span className="card-title">{JOBS[id].title}</span>
            <span className="card-text">{JOBS[id].cardBlurb}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
