import { useId } from 'react'
import { LOOK_LABELS } from '../../character/lookLabels'
import { ACCESSORY_IDS, EYE_IDS, HEAD_PART_IDS, PATTERN_IDS, TAIL_IDS } from '../../core/constants'
import type { Look } from '../../core/types'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'

type Group = { key: Exclude<keyof Look, 'color'>; legend: string; options: readonly string[]; labels: Record<string, string> }

const GROUPS: Group[] = [
  { key: 'eyes', legend: 'Eyes', options: EYE_IDS, labels: LOOK_LABELS.eyes },
  { key: 'head', legend: 'Head', options: HEAD_PART_IDS, labels: LOOK_LABELS.head },
  { key: 'tail', legend: 'Tail', options: TAIL_IDS, labels: LOOK_LABELS.tail },
  { key: 'pattern', legend: 'Pattern', options: PATTERN_IDS, labels: LOOK_LABELS.pattern },
  { key: 'accessory', legend: 'Accessory', options: ACCESSORY_IDS, labels: LOOK_LABELS.accessory },
]

export function Step07Look({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  const colorId = useId()
  return (
    <section>
      <h2 className="step-title">Give it a look</h2>
      <p className="step-lead">Watch it change as you pick.</p>
      {GROUPS.map((g) => (
        <fieldset key={g.key} className="pick-group" role="radiogroup">
          <legend className="field-label">{g.legend}</legend>
          <div className="pick-options">
            {g.options.map((o) => (
              <label key={o} className="pick-option">
                <input
                  type="radio"
                  name={`look-${g.key}`}
                  checked={setup.look[g.key] === o}
                  onChange={() => dispatch({ type: 'setLook', look: { [g.key]: o } })}
                />
                <span>{g.labels[o]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="pick-group">
        <label htmlFor={colorId} className="field-label">Color</label>
        <input
          id={colorId}
          className="color-input"
          type="color"
          value={setup.look.color}
          onChange={(e) => dispatch({ type: 'setLook', look: { color: e.target.value } })}
        />
      </div>
      <button type="button" className="btn btn-primary" onClick={onNext}>Next</button>
    </section>
  )
}
