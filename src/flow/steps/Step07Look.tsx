import { useId } from 'react'
import { ACCESSORY_IDS, EYE_IDS, HEAD_PART_IDS, PATTERN_IDS, TAIL_IDS } from '../../core/constants'
import type { Look } from '../../core/types'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'

type Group = { key: Exclude<keyof Look, 'color'>; legend: string; options: readonly string[]; labels: Record<string, string> }

const GROUPS: Group[] = [
  {
    key: 'eyes', legend: 'Eyes', options: EYE_IDS,
    labels: { round: 'Round eyes', sleepy: 'Sleepy eyes', sparkle: 'Sparkly eyes', dot: 'Dot eyes', wide: 'Wide eyes', visor: 'Visor' },
  },
  {
    key: 'head', legend: 'Head', options: HEAD_PART_IDS,
    labels: { 'round-ears': 'Round ears', 'cat-ears': 'Cat ears', horns: 'Little horns', antenna: 'Antenna', 'double-antenna': 'Two antennae', leaf: 'Leaf' },
  },
  {
    key: 'tail', legend: 'Tail', options: TAIL_IDS,
    labels: { none: 'No tail', curly: 'Curly tail', zigzag: 'Zigzag tail', fluffy: 'Fluffy tail', spring: 'Springy tail' },
  },
  {
    key: 'pattern', legend: 'Pattern', options: PATTERN_IDS,
    labels: { plain: 'Plain', spots: 'Spots', stripes: 'Stripes', belly: 'Light belly' },
  },
  {
    key: 'accessory', legend: 'Accessory', options: ACCESSORY_IDS,
    labels: { none: 'None', bow: 'Bow', scarf: 'Scarf', glasses: 'Glasses', beanie: 'Beanie', headphones: 'Headphones', backpack: 'Backpack', flower: 'Flower', crown: 'Crown' },
  },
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
