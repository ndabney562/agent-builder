import { track } from '../../analytics/track'
import { Creature } from '../../character/Creature'
import { CreatureBoundary } from '../../character/CreatureBoundary'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'

export function Step01Landing({ onNext }: StepProps) {
  const { setup } = useSetup()
  return (
    <section className="step-landing">
      <div className="landing-egg" aria-hidden="true">
        <CreatureBoundary body={setup.body}>
          <Creature setup={setup} stage="egg" id="landing-egg" />
        </CreatureBoundary>
      </div>
      <h2 className="step-title landing-title">Hatch your own AI helper in 10 minutes.</h2>
      <p className="step-lead">Pick an egg, give it a name and a look, then take it home to ChatGPT. It gets to know you as you chat.</p>
      <button
        type="button"
        className="btn btn-primary btn-big"
        onClick={() => {
          track({ name: 'started' })
          onNext()
        }}
      >
        Hatch my helper
      </button>
      <p className="landing-facts">Free · about 10 minutes · lives in ChatGPT</p>
    </section>
  )
}
