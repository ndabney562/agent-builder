import type { Setup, StepNumber } from '../../core/types'
import { cleanText } from '../../core/clean'
import { NAME_MAX } from '../../core/constants'
import { useSetup } from '../../state/SetupContext'

function missing(setup: Setup): { step: StepNumber; label: string } {
  if (!setup.body) return { step: 3, label: 'Go back and pick an egg' }
  if (!cleanText(setup.name, NAME_MAX)) return { step: 4, label: 'Go back and add a name' }
  return { step: 7, label: 'Go back to the review' }
}

/** Shown on steps 8 and 9 instead of crashing when the instructions can't be put together. */
export function MissingPiece() {
  const { setup, dispatch } = useSetup()
  const m = missing(setup)
  return (
    <section>
      <h2 className="step-title">One thing is missing</h2>
      <p className="step-lead">Your helper needs an egg and a name before it can go home.</p>
      <button type="button" className="btn btn-primary" onClick={() => dispatch({ type: 'goTo', step: m.step })}>
        {m.label}
      </button>
    </section>
  )
}
