import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { cleanText } from '../core/clean'
import { Creature } from '../character/Creature'
import { CreatureBoundary } from '../character/CreatureBoundary'
import { APP_NAME, NAME_MAX } from '../core/constants'
import type { Setup } from '../core/types'
import { eraseAll } from '../state/persist'
import { useSetup } from '../state/SetupContext'
import { ConfirmErase } from '../ui/ConfirmErase'

/** Set once this tab has opened the flow, so a reload doesn't ask again. */
export const SEEN_KEY = 'agentbuilder:seen'

function seenThisTab(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null
  } catch {
    return false
  }
}

function markSeen(): void {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // a reload will just ask again
  }
}

/** How far along, in growth words rather than step numbers. */
export function howFar(step: number, worked = false): string {
  if (worked) return 'is home and ready to help'
  if (step >= 9) return 'is ready to help'
  if (step <= 3) return 'is still in its egg, waiting for you'
  if (step <= 4) return 'has just hatched and is waiting for you'
  if (step <= 6) return 'is growing up and waiting for you'
  return 'is almost ready to go home'
}

function hasProgress(s: Setup): boolean {
  return s.furthestStep > 1
}

/**
 * On a new visit with saved progress, asks "continue or start over?" before
 * the flow opens. The flow mounts only after the choice.
 */
export function WelcomeBack({ children }: { children: ReactNode }) {
  const { setup, dispatch } = useSetup()
  const [asking, setAsking] = useState(() => hasProgress(setup) && !seenThisTab())
  const [confirming, setConfirming] = useState(false)
  const startOverRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!asking) markSeen()
  }, [asking])

  const cancelErase = useCallback(() => {
    setConfirming(false)
    startOverRef.current?.focus()
  }, [])
  const confirmErase = useCallback(() => {
    eraseAll()
    dispatch({ type: 'reset' })
    setAsking(false)
  }, [dispatch])

  if (!asking) return <>{children}</>

  const name = cleanText(setup.name, NAME_MAX)
  const who = name || 'Your creature'

  return (
    <div className="flow">
      <header className="flow-header">
        <h1 className="app-name" translate="no">{APP_NAME}</h1>
      </header>
      <main className="step">
        <section className="step-welcome">
          <div className="landing-egg" aria-hidden="true">
            <CreatureBoundary body={setup.body}>
              <Creature setup={setup} id="welcome-creature" />
            </CreatureBoundary>
          </div>
          <h2 className="step-title">Welcome back!</h2>
          <p className="step-lead">
            {who} {howFar(setup.step, setup.worked)}. Pick up where you left off, or start fresh.
          </p>
          <div className="welcome-actions">
            <button type="button" className="btn btn-primary" onClick={() => setAsking(false)}>
              Continue
            </button>
            <button ref={startOverRef} type="button" className="btn btn-secondary" onClick={() => setConfirming(true)}>
              Start over
            </button>
          </div>
        </section>
      </main>
      {confirming && <ConfirmErase onCancel={cancelErase} onConfirm={confirmErase} />}
    </div>
  )
}
