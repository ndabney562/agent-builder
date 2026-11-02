import { NAME_MAX } from '../core/constants'
import { cleanText } from '../core/clean'
import type { AccessoryId, EyeId, HeadPartId, PatternId, Setup, Stage, TailId } from '../core/types'
import { JOBS } from '../templates/schema'
import { colorName } from './colorName'

const EYES: Record<EyeId, string> = {
  round: 'round eyes', sleepy: 'sleepy eyes', sparkle: 'sparkly eyes', dot: 'dot eyes', wide: 'wide eyes', visor: 'a visor',
}
const HEADS: Record<HeadPartId, string> = {
  'round-ears': 'round ears', 'cat-ears': 'cat ears', horns: 'little horns', antenna: 'an antenna',
  'double-antenna': 'two antennae', leaf: 'a leaf on top',
}
const TAILS: Record<TailId, string> = {
  none: '', curly: 'a curly tail', zigzag: 'a zigzag tail', fluffy: 'a fluffy tail', spring: 'a springy tail',
}
const ACCESSORIES: Record<AccessoryId, string> = {
  none: '', bow: 'a bow', scarf: 'a scarf', glasses: 'glasses', beanie: 'a beanie',
  headphones: 'headphones', backpack: 'a backpack', flower: 'a flower', crown: 'a crown',
}
const PATTERNS: Record<PatternId, string> = {
  plain: '', spots: 'It has spots.', stripes: 'It has stripes.', belly: 'It has a lighter belly.',
}
const ORDER: Stage[] = ['egg', 'hatchling', 'sprout', 'kid', 'grown', 'ready']
const atLeast = (stage: Stage, min: Stage) => ORDER.indexOf(stage) >= ORDER.indexOf(min)

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function describeCreature(setup: Setup, stage: Stage): string {
  const body = setup.body ?? 'blob'
  if (stage === 'egg') return setup.body ? `A ${body} egg, waiting to hatch.` : 'An egg, waiting to hatch.'
  const color = colorName(setup.look.color)
  const hatchling = stage === 'hatchling'
  const eyes = hatchling ? 'its eyes closed' : EYES[setup.look.eyes]
  const parts = [eyes, HEADS[setup.look.head], TAILS[setup.look.tail]].filter(Boolean)
  const acc = ACCESSORIES[setup.look.accessory]
  const sentences = [`A ${hatchling ? 'small ' : ''}${color} ${body} with ${joinList(parts)}${acc ? `, wearing ${acc}` : ''}.`]
  const pattern = PATTERNS[setup.look.pattern]
  if (pattern) sentences.push(pattern)
  if (setup.job && atLeast(stage, 'sprout')) sentences.push(`It holds ${JOBS[setup.job].prop}.`)
  const name = cleanText(setup.name, NAME_MAX)
  if (name && atLeast(stage, 'kid')) sentences.push(`Its name tag says ${name}.`)
  if (stage === 'ready') sentences.push('It glows, ready to go.')
  return sentences.join(' ')
}
