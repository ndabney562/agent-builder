import { ANSWER_MAX, NEVER_DO_MAX } from '../../core/constants'
import { useSetup } from '../../state/SetupContext'
import { JOBS } from '../../templates/schema'
import type { StepProps } from '../Flow'

export const PRIVACY_NOTE =
  'Heads up: what you paste into ChatGPT goes to OpenAI. To keep it out of training, turn off "Improve the model for everyone" in ChatGPT Settings → Data controls. Skip health details, passwords and account numbers.'

const SHOWN = 2

export function Step08About({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  const job = setup.job
  const questions = job ? JOBS[job].aboutQuestions : []
  const stored = (job && setup.about[job]) || {}
  const field = (q: (typeof questions)[number]) => (
    <div key={q.id} className="about-field">
      <label htmlFor={`about-${q.id}`} className="field-label">{q.question}</label>
      <input
        id={`about-${q.id}`}
        className="text-input"
        type="text"
        maxLength={ANSWER_MAX}
        autoComplete="off"
        placeholder={q.placeholder}
        value={stored[q.id] ?? ''}
        onChange={(e) => dispatch({ type: 'setAnswer', questionId: q.id, answer: e.target.value })}
      />
    </div>
  )
  // The first two questions show; the rest wait under "More about me" (open if any already has an answer).
  const first = questions.slice(0, SHOWN)
  const more = questions.slice(SHOWN)
  const moreAnswered = more.some((q) => (stored[q.id] ?? '').trim() !== '')
  return (
    <section>
      <h2 className="step-title">Tell it about you</h2>
      <div className="about-intro">
        <p className="step-lead">All optional. Share only what you are happy to paste.</p>
        <button type="button" className="btn-link btn-skip" onClick={onNext}>Skip for now</button>
      </div>
      <p className="privacy-note">{PRIVACY_NOTE}</p>
      <form
        className="about-form"
        onSubmit={(e) => {
          e.preventDefault()
          onNext()
        }}
      >
        {first.map(field)}
        {more.length > 0 && (
          <details className="help about-more" open={moreAnswered}>
            <summary>More about me ({more.length} more)</summary>
            <div className="about-form">{more.map(field)}</div>
          </details>
        )}
        <div className="about-field about-boundary">
          <label htmlFor="about-never-do" className="field-label">Never do this</label>
          <p className="field-hint">A line it should never cross, like "never use bad language".</p>
          <textarea
            id="about-never-do"
            className="text-input text-area"
            maxLength={NEVER_DO_MAX}
            rows={3}
            placeholder="Anything it should never do"
            value={setup.neverDo}
            onChange={(e) => dispatch({ type: 'setNeverDo', text: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-primary">Next</button>
      </form>
    </section>
  )
}
