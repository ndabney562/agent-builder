import { useId } from 'react'
import { NAME_MAX } from '../../core/constants'
import { cleanText } from '../../core/clean'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'

export function Step05Name({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  const inputId = useId()
  const ok = cleanText(setup.name, NAME_MAX) !== ''

  return (
    <section>
      <h2 className="step-title">Name it</h2>
      <form
        className="name-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (ok) onNext()
        }}
      >
        <label htmlFor={inputId} className="field-label">Your helper's name</label>
        <input
          id={inputId}
          className="text-input"
          type="text"
          maxLength={NAME_MAX}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          value={setup.name}
          onChange={(e) => dispatch({ type: 'setName', name: e.target.value })}
        />
        <button type="submit" className="btn btn-primary" disabled={!ok}>Next</button>
      </form>
    </section>
  )
}
