import type { StepNumber } from '../core/types'
import { TIPS } from './tips'

/** Splits a tip into its first sentence (always shown) and the rest (behind "Why?"). */
export function splitTip(tip: string): [string, string] {
  const end = tip.indexOf('. ')
  return end === -1 ? [tip, ''] : [tip.slice(0, end + 1), tip.slice(end + 2)]
}

export function Tip({ step }: { step: StepNumber }) {
  const [first, rest] = splitTip(TIPS[step])
  return (
    <aside className="tip">
      {rest ? (
        <details>
          <summary><strong>Tip:</strong> {first} <span className="tip-more">Why?</span></summary>
          <p>{rest}</p>
        </details>
      ) : (
        <p><strong>Tip:</strong> {first}</p>
      )}
    </aside>
  )
}
