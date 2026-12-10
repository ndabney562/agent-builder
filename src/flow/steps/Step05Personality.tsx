import { useId } from 'react'
import { DIRECTNESS, LENGTHS, NEVER_DO_MAX, TONES } from '../../core/constants'
import type { Personality } from '../../core/types'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'
import { nextLabel } from '../nextLabel'
import { pickedLine, PREVIEW_QUESTION, sampleReply } from '../tonePreview'

interface Row<K extends keyof Personality> {
  key: K
  name: string
  stops: readonly Personality[K][]
  words: [string, string, string]
}

const ROWS: Row<keyof Personality>[] = [
  { key: 'tone', name: 'Playful or serious', stops: TONES, words: ['Playful', 'Balanced', 'Serious'] },
  { key: 'length', name: 'Brief or detailed', stops: LENGTHS, words: ['Brief', 'Medium', 'Detailed'] },
  { key: 'directness', name: 'Gentle or blunt', stops: DIRECTNESS, words: ['Gentle', 'Honest', 'Blunt'] },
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
      <div className="slider-stops" aria-hidden="true">
        {row.words.map((w, i) => <span key={w} className={i === value ? 'is-on' : undefined}>{w}</span>)}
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
      <p className="step-lead">Slide each one to the spot you like. You can change it later.</p>
      <div className="slider-list">
        {ROWS.map((r) => <Slider key={r.key} row={r} />)}
      </div>
      <p className="picked-line">{pickedLine(setup.personality)}</p>
      <figure className="tone-preview">
        <figcaption className="field-hint">Example of how it might sound (not part of its instructions)</figcaption>
        <p className="tone-q">{PREVIEW_QUESTION}</p>
        <p className="tone-a">{sampleReply(setup.personality)}</p>
      </figure>
      <div className="never-do">
        <label htmlFor={neverId} className="field-label">Never do this (optional)</label>
        <p className="field-hint">A line it should never cross, like "never use bad language".</p>
        <textarea
          id={neverId}
          name="never-do"
          autoComplete="off"
          className="text-input text-area"
          maxLength={NEVER_DO_MAX}
          rows={3}
          placeholder="e.g. Never use bad language…"
          value={setup.neverDo}
          onChange={(e) => dispatch({ type: 'setNeverDo', text: e.target.value })}
        />
      </div>
      <button type="button" className="btn btn-primary btn-next" onClick={onNext}>{nextLabel(5, setup.name)}</button>
    </section>
  )
}
