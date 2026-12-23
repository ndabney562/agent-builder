import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Creature } from '../../character/Creature'
import { CreatureBoundary } from '../../character/CreatureBoundary'
import { LOOK_LABELS } from '../../character/lookLabels'
import { POSES } from '../../character/poses'
import { ACCESSORY_IDS, EYE_IDS, HEAD_PART_IDS, PATTERN_IDS, TAIL_IDS } from '../../core/constants'
import type { BodyType, Look } from '../../core/types'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'
import { nextLabel } from '../nextLabel'

type PartKey = Exclude<keyof Look, 'color'>
type Group = { key: PartKey; legend: string; options: readonly string[]; labels: Record<string, string> }
type Tab = PartKey | 'color'

const GROUPS: Group[] = [
  { key: 'eyes', legend: 'Eyes', options: EYE_IDS, labels: LOOK_LABELS.eyes },
  { key: 'head', legend: 'Head', options: HEAD_PART_IDS, labels: LOOK_LABELS.head },
  { key: 'tail', legend: 'Tail', options: TAIL_IDS, labels: LOOK_LABELS.tail },
  { key: 'pattern', legend: 'Pattern', options: PATTERN_IDS, labels: LOOK_LABELS.pattern },
  { key: 'accessory', legend: 'Accessory', options: ACCESSORY_IDS, labels: LOOK_LABELS.accessory },
]
const TABS: Array<{ key: Tab; label: string }> = [...GROUPS.map((g) => ({ key: g.key, label: g.legend })), { key: 'color', label: 'Color' }]

/** Ready-made colors, including the concept sheet's cream; any other color is one tap away. */
export const SWATCHES: Array<[string, string]> = [
  ['#FBF6EA', 'Cream'], ['#7FC8A9', 'Mint'], ['#C9B0EF', 'Lavender'], ['#8EC9F0', 'Sky blue'],
  ['#F28B6E', 'Coral'], ['#FFD166', 'Sunny yellow'], ['#F7A6C8', 'Pink'], ['#24346B', 'Navy'],
]

/** A square close-up (viewBox) around the part being picked, for the option pictures. */
function thumbBox(body: BodyType, key: PartKey): string {
  const a = POSES[body].grown.anchors
  const box = (cx: number, cy: number, size: number) => `${cx - size / 2} ${cy - size / 2} ${size} ${size}`
  switch (key) {
    case 'eyes': return box(a.eyes.x, a.eyes.y, 210)
    case 'head': return box(a.head.x, a.head.y + 30, 270)
    case 'tail': return box(a.tail.x - 10, a.tail.y - 40, 230)
    case 'pattern': return box(256, 340, 330)
    case 'accessory': return box(256, 270, 430)
  }
}

export function Step06Look({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  const colorId = useId()
  const baseId = useId()
  const [tab, setTab] = useState<Tab>('eyes')
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const body = setup.body ?? 'blob'

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.key === tab)
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    e.preventDefault()
    const next = TABS[(i + step + TABS.length) % TABS.length].key
    setTab(next)
    tabRefs.current[next]?.focus()
  }

  const group = GROUPS.find((g) => g.key === tab)
  const swatchPicked = SWATCHES.some(([hex]) => hex.toLowerCase() === setup.look.color.toLowerCase())

  return (
    <section>
      <h2 className="step-title">Give it a look</h2>
      <p className="step-lead">Pick a part, then watch it change.</p>
      <div className="look-tabs" role="tablist" aria-label="Parts to change">
        {TABS.map((t) => (
          <button
            key={t.key}
            ref={(el) => { tabRefs.current[t.key] = el }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${t.key}`}
            aria-controls={`${baseId}-panel`}
            aria-selected={tab === t.key}
            tabIndex={tab === t.key ? 0 : -1}
            className="look-tab"
            onClick={() => setTab(t.key)}
            onKeyDown={onTabKey}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="look-panel" role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${tab}`}>
        {group && (
          <fieldset key={group.key} className="pick-group" role="radiogroup" aria-label={group.legend}>
            <legend className="visually-hidden">{group.legend}</legend>
            <div className="look-options">
              {group.options.map((o) => (
                <label key={o} className="look-option">
                  <input
                    type="radio"
                    className="look-radio"
                    name={`look-${group.key}`}
                    checked={setup.look[group.key] === o}
                    onChange={() => dispatch({ type: 'setLook', look: { [group.key]: o } })}
                  />
                  <span className="look-thumb" aria-hidden="true">
                    <CreatureBoundary body={setup.body}>
                      <Creature
                        setup={{ ...setup, name: '', look: { ...setup.look, [group.key]: o } }}
                        stage="grown"
                        id={`${baseId}-${group.key}-${o}`}
                        thumb={thumbBox(body, group.key)}
                      />
                    </CreatureBoundary>
                  </span>
                  <span className="look-name">{group.labels[o]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {tab === 'color' && (
          <>
            <fieldset className="pick-group" role="radiogroup" aria-label="Color">
              <legend className="visually-hidden">Color</legend>
              <div className="swatches">
                {SWATCHES.map(([hex, name]) => (
                  <label key={hex} className="swatch">
                    <input
                      type="radio"
                      className="look-radio"
                      name="look-color"
                      checked={setup.look.color.toLowerCase() === hex.toLowerCase()}
                      onChange={() => dispatch({ type: 'setLook', look: { color: hex } })}
                    />
                    <span className="swatch-dot" style={{ background: hex }} aria-hidden="true" />
                    <span className="look-name">{name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className={`any-color${swatchPicked ? '' : ' is-picked'}`}>
              <label htmlFor={colorId} className="field-label">Any color</label>
              <input
                id={colorId}
                className="color-input"
                type="color"
                value={setup.look.color}
                onChange={(e) => dispatch({ type: 'setLook', look: { color: e.target.value } })}
              />
            </div>
          </>
        )}
      </div>
      <button type="button" className="btn btn-primary btn-next" onClick={onNext}>{nextLabel(6, setup.name)}</button>
    </section>
  )
}
