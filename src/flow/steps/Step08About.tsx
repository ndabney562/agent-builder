import { ANSWER_MAX, NEVER_DO_MAX } from '../../core/constants'
import { useSetup } from '../../state/SetupContext'
import { JOBS } from '../../templates/schema'
import type { StepProps } from '../Flow'

export const PRIVACY_NOTE =
  'Heads up: what you paste into ChatGPT goes to OpenAI. To keep it out of training, turn off "Improve the model for everyone" in ChatGPT Settings → Data controls. Skip health details, passwords and account numbers.'

export function Step08About({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  const job = setup.job
  const questions = job ? JOBS[job].aboutQuestions : []
  const stored = (job && setup.about[job]) || {}
  return (
    <section>
      <h2 className="step-title">Tell it about you</h2>
      <p className="step-lead">All optional. Share only what you are happy to paste.</p>
      <p className="privacy-note">{PRIVACY_NOTE}</p>
      <form
        className="about-form"
        onSubmit={(e) => {
          e.preventDefault()
          onNext()
        }}
      >
        {questions.map((q) => (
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
        ))}
        <div className="about-field">
          <label htmlFor="about-never-do" className="field-label">Never do this</label>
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
        <button type="button" className="btn-link" onClick={onNext}>Skip</button>
      </form>
    </section>
  )
}
