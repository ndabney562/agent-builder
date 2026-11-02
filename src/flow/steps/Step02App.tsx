import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'

export function Step02App({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  return (
    <section>
      <h2 className="step-title">Where will your helper live?</h2>
      <div className="card-list">
        <button
          type="button"
          className="card"
          aria-pressed={setup.app === 'chatgpt'}
          onClick={() => {
            dispatch({ type: 'setApp', app: 'chatgpt' })
            onNext()
          }}
        >
          <span className="card-title">ChatGPT</span>
          <span className="card-text">Works with the free plan.</span>
        </button>
        <button type="button" className="card" disabled>
          <span className="card-title">Claude</span>
          <span className="card-badge">Coming soon</span>
        </button>
        <button type="button" className="card" disabled>
          <span className="card-title">Gemini</span>
          <span className="card-badge">Coming soon</span>
        </button>
      </div>
      <details className="help">
        <summary>No ChatGPT account yet?</summary>
        <ol>
          <li>
            Go to{' '}
            <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer">chatgpt.com</a>.
          </li>
          <li>Tap Sign up and follow the steps.</li>
          <li>The free plan works. You don't need to pay.</li>
        </ol>
      </details>
    </section>
  )
}
