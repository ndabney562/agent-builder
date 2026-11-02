import { useSetup } from '../../state/SetupContext'
import { JOBS } from '../../templates/schema'
import { assemble } from '../../templates/assemble'
import { summarize } from '../../templates/summary'
import { cleanText } from '../../core/clean'
import { NAME_MAX } from '../../core/constants'
import type { StepProps } from '../Flow'

export function Step09Meet({ onNext }: StepProps) {
  const { setup } = useSetup()
  let dropped: string[] = []
  try {
    dropped = assemble(setup).droppedAnswerIds
  } catch {
    dropped = []
  }
  const labels = setup.job
    ? JOBS[setup.job].aboutQuestions.filter((q) => dropped.includes(q.id)).map((q) => q.label)
    : []
  const name = cleanText(setup.name, NAME_MAX)
  return (
    <section>
      <h2 className="step-title">{name ? `Meet ${name}` : 'Meet your helper'}</h2>
      <ul className="summary-list">
        {summarize(setup).map((b) => <li key={b}>{b}</li>)}
      </ul>
      {labels.length > 0 && (
        <div className="dropped-note" role="note">
          <p>Some answers didn't fit and were left out:</p>
          <ul>
            {labels.map((l) => <li key={l}>{l}</li>)}
          </ul>
          <button type="button" className="btn btn-secondary" onClick={() => window.history.back()}>Edit answers</button>
        </div>
      )}
      <button type="button" className="btn btn-primary" onClick={onNext}>Next</button>
    </section>
  )
}
