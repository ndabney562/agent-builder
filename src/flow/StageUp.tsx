import { NAME_MAX } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup, Stage } from '../core/types'
import { JOBS } from '../templates/schema'

export function stageUpLine(stage: Stage, setup: Setup): string {
  const name = cleanText(setup.name, NAME_MAX) || 'Your helper'
  const job = setup.job ? JOBS[setup.job] : null
  switch (stage) {
    case 'egg': return ''
    case 'hatchling': return 'It hatched!'
    case 'sprout': return job ? `It found its job: ${job.title}!` : 'It found its job!'
    case 'kid': return `${name} has a personality now!`
    case 'grown': return job ? `${name} learned ${job.learnedLine}!` : `${name} is all grown up!`
    case 'ready': return `${name} is ready to go home!`
  }
}

/** Always-present live region; `line` is set for 1.5 s after a stage-up. */
export function StageUp({ line }: { line: string | null }) {
  return (
    <div role="status" className="stage-up">
      {line && <span key={line} className="stage-up-pop">{line}</span>}
    </div>
  )
}
