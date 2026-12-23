import { useSetup } from '../../state/SetupContext'
import { introLine, summarize } from '../../templates/summary'
import { cleanText } from '../../core/clean'
import { NAME_MAX } from '../../core/constants'
import type { StepProps } from '../Flow'
import { nextLabel } from '../nextLabel'

export function Step07Meet({ onNext }: StepProps) {
  const { setup } = useSetup()
  const name = cleanText(setup.name, NAME_MAX)
  return (
    <section>
      <h2 className="step-title">{name ? `Meet ${name}` : 'Meet your helper'}</h2>
      <p className="meet-intro">{introLine(setup)}</p>
      <h3 className="field-label meet-list-title">{name ? `What ${name} will do` : 'What it will do'}</h3>
      <ul className="summary-list">
        {summarize(setup).map((b) => <li key={b}>{b}</li>)}
      </ul>
      <button type="button" className="btn btn-primary btn-next" onClick={onNext}>{nextLabel(7, setup.name)}</button>
    </section>
  )
}
