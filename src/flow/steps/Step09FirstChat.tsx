import { useCallback, useRef, useState } from 'react'
import { track, type FeedbackReason } from '../../analytics/track'
import { cleanText } from '../../core/clean'
import { NAME_MAX } from '../../core/constants'
import { eraseAll } from '../../state/persist'
import { useSetup } from '../../state/SetupContext'
import { ConfirmErase } from '../../ui/ConfirmErase'
import { CopyButton } from '../../ui/CopyButton'
import type { StepProps } from '../Flow'
import { tryAssemble } from '../../templates/assemble'
import { MissingPiece } from './MissingPiece'

const REASONS: Array<[FeedbackReason, string]> = [
  ['looked-different', 'ChatGPT looked different'],
  ['confusing-step', 'Confusing step'],
  ['didnt-act-right', "It didn't act right"],
]

export function Step09FirstChat(_props: StepProps) {
  const { setup, dispatch } = useSetup()
  const out = tryAssemble(setup)
  const worked = setup.worked
  const [feedback, setFeedback] = useState<'none' | 'asking-why' | 'done'>('none')
  const [confirming, setConfirming] = useState(false)
  const eraseRef = useRef<HTMLButtonElement>(null)

  const cancelErase = useCallback(() => {
    setConfirming(false)
    eraseRef.current?.focus()
  }, [])
  const confirmErase = useCallback(() => {
    eraseAll()
    dispatch({ type: 'reset' })
  }, [dispatch])

  if (!out) return <MissingPiece />
  const name = cleanText(setup.name, NAME_MAX)

  return (
    <section>
      <h2 className="step-title">Say hi to {name}</h2>
      <p className="step-lead">Open the {name} project in ChatGPT, start a new chat, and send this:</p>
      <p className="first-message">{out.firstUserMessage}</p>
      <CopyButton text={out.firstUserMessage} label="Copy first message" className="btn btn-secondary" />

      <div className="worked">
        <button
          type="button"
          className="btn btn-primary"
          disabled={worked}
          onClick={() => {
            track({ name: 'it-worked' })
            dispatch({ type: 'markWorked' })
          }}
        >
          It worked!
        </button>
        <p className="celebrate" role="status">{worked ? `Yay! ${name} is home and ready to help.` : ''}</p>
        {worked && <p className="field-hint worked-note">This device remembers. Come back any time to copy the instructions again.</p>}
      </div>

      <div className="feedback">
        {feedback === 'done' ? (
          <p className="feedback-thanks" role="status">Thanks for telling us!</p>
        ) : (
          <>
            <p className="field-label">Was this easy?</p>
            <div className="feedback-row">
              <button
                type="button"
                className="btn-emoji"
                aria-label="This helped"
                onClick={() => {
                  track({ name: 'feedback-up' })
                  setFeedback('done')
                }}
              >
                <span aria-hidden="true">👍</span>
              </button>
              <button
                type="button"
                className="btn-emoji"
                aria-label="This didn't help"
                aria-expanded={feedback === 'asking-why'}
                onClick={() => setFeedback('asking-why')}
              >
                <span aria-hidden="true">👎</span>
              </button>
            </div>
            {feedback === 'asking-why' && (
              <div className="feedback-reasons" role="group" aria-label="What went wrong?">
                <p>What went wrong?</p>
                {REASONS.map(([reason, label]) => (
                  <button
                    key={reason}
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      track({ name: 'feedback-down', reason })
                      setFeedback('done')
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <footer className="step-footer">
        <button ref={eraseRef} type="button" className="btn-link btn-erase" onClick={() => setConfirming(true)}>
          Start over and erase
        </button>
      </footer>

      {confirming && <ConfirmErase onCancel={cancelErase} onConfirm={confirmErase} />}
    </section>
  )
}
