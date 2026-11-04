import { NAME_MAX } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup, Stage } from '../core/types'

export function stageUpLine(stage: Stage, setup: Setup): string {
  const name = cleanText(setup.name, NAME_MAX) || 'Your helper'
  switch (stage) {
    case 'egg': return ''
    case 'hatchling': return 'It hatched!'
    case 'sprout': return `${name} has a name now!`
    case 'kid': return `${name} has a personality now!`
    case 'grown': return `${name} has a new look!`
    case 'ready': return `${name} is ready to go home!`
  }
}
