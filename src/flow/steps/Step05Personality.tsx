import { useId } from 'react'
import { DIRECTNESS, LENGTHS, NEVER_DO_MAX, TONES } from '../../core/constants'
import type { Personality } from '../../core/types'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'

interface Row<K extends keyof Personality> {
  key: K
  name: string
  stops: readonly Personality[K][]
  ends: [string, string]
  words: [string, string, string]
}

const ROWS: Row<keyof Personality>[] = [
  { key: 'tone', name: 'Playful or serious', stops: TONES, ends: ['Playful', 'Serious'], words: ['Playful', 'In the middle', 'Serious'] },
  { key: 'length', name: 'Brief or detailed', stops: LENGTHS, ends: ['Brief', 'Detailed'], words: ['Brief', 'In the middle', 'Detailed'] },
  { key: 'directness', name: 'Gentle or blunt', stops: DIRECTNESS, ends: ['Gentle', 'Blunt'], words: ['Gentle', 'In the middle', 'Blunt'] },
]

function Slider({ row }: { row: Row<keyof Personality> }) {
  const { setup, dispatch } = useSetup()
  const id = useId()
  const value = Math.max(0, row.stops.indexOf(setup.personality[row.key]))
  return (
    <div className="slider-row">
      <label htmlFor={id} className="field-label">{row.name}</label>
      <input
        id={id}
        className="slider"
        type="range"
        min={0}
        max={2}
        step={1}
        value={value}
        aria-valuetext={row.words[value]}
        onChange={(e) => {
          const stop = row.stops[Number(e.target.value)]
          if (stop) dispatch({ type: 'setPersonality', personality: { [row.key]: stop } })
        }}
      />
      <div className="slider-ends" aria-hidden="true">
        <span>{row.ends[0]}</span>
        <span>{row.ends[1]}</span>
      </div>
    </div>
  )
}

export function Step05Personality({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  const neverId = useId()
  return (
    <section>
      <h2 className="step-title">Pick its personality</h2>
      <p className="step-lead">Slide each one to the spot you like. You can change this later.</p>
      <div className="slider-list">
        {ROWS.map((r) => <Slider key={r.key} row={r} />)}
      </div>
      <div className="never-do">
        <label htmlFor={neverId} className="field-label">Never do this (optional)</label>
        <p className="field-hint">A line it should never cross, like "never use bad language".</p>
        <textarea
          id={neverId}
          className="text-input text-area"
          maxLength={NEVER_DO_MAX}
          rows={3}
          placeholder="Anything it should never do"
          value={setup.neverDo}
          onChange={(e) => dispatch({ type: 'setNeverDo', text: e.target.value })}
        />
      </div>
      <button type="button" className="btn btn-primary" onClick={onNext}>Next</button>
    </section>
  )
}
