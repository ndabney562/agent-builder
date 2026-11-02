import type { StepNumber } from '../core/types'
import { TIPS } from './tips'

export function Tip({ step }: { step: StepNumber }) {
  return (
    <aside className="tip">
      <p><strong>Tip:</strong> {TIPS[step]}</p>
    </aside>
  )
}
