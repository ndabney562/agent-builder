import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'

export function Step02App({ onNext }: StepProps) {
  const { dispatch } = useSetup()
  return (
    <section>
      <h2 className="step-title">Your helper will live in ChatGPT</h2>
      <p className="step-lead">It works with the free plan.</p>
      <button
        type="button"
        className="btn btn-primary btn-big"
        onClick={() => {
          dispatch({ type: 'setApp', app: 'chatgpt' })
          onNext()
        }}
      >
        Continue with ChatGPT
      </button>
      <details className="help">
        <summary>Other apps are coming</summary>
        <p className="help-text">Claude and Gemini are coming soon. For now, your helper lives in ChatGPT.</p>
      </details>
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
