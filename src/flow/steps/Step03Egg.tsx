import { useEffect, useRef, useState } from 'react'
import { track } from '../../analytics/track'
import { Creature } from '../../character/Creature'
import { CreatureBoundary } from '../../character/CreatureBoundary'
import { BODY_TYPES } from '../../core/constants'
import type { BodyType } from '../../core/types'
import { useSetup } from '../../state/SetupContext'
import type { StepProps } from '../Flow'
import { prefersReducedMotion } from '../motion'
import { HATCH_MS } from '../timing'

const LABEL: Record<BodyType, string> = { blob: 'Blob egg', robot: 'Robot egg' }

export function Step03Egg({ onNext }: StepProps) {
  const { setup, dispatch } = useSetup()
  const [hatching, setHatching] = useState<BodyType | null>(null)
  const busy = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current)
  }, [])

  function pick(body: BodyType) {
    if (busy.current) return
    busy.current = true
    dispatch({ type: 'setBody', body })
    track({ name: 'hatched', body })
    if (prefersReducedMotion()) {
      onNext()
      return
    }
    setHatching(body)
    timer.current = setTimeout(onNext, HATCH_MS)
  }

  return (
    <section>
      <h2 className="step-title">Pick your egg</h2>
      <p className="step-lead">Tap an egg to hatch it.</p>
      <div className="egg-list">
        {BODY_TYPES.map((body) => (
          <button
            key={body}
            type="button"
            className={`egg-btn${hatching === body ? ' is-hatching' : ''}`}
            aria-pressed={setup.stage !== 'egg' && setup.body === body}
            disabled={hatching !== null}
            onClick={() => pick(body)}
          >
            <span className="egg-art" aria-hidden="true">
              <CreatureBoundary body={body}>
                <Creature setup={{ ...setup, body }} stage="egg" id={`egg-${body}`} />
              </CreatureBoundary>
              <span className="egg-crack" />
            </span>
            <span className="egg-label">{LABEL[body]}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
