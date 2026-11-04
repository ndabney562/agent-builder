import { MAX_CHARS, NAME_MAX, NEVER_DO_MAX, TEMPLATE_VERSION } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup } from '../core/types'
import { COMMON, PERSONALITY } from './schema'

/** Most never-do lines kept; keeps the fixed budget predictable. */
export const MAX_NEVER_LINES = 5

export interface Assembled {
  instructions: string
  firstUserMessage: string
}

/** Replace {key} in a template string. Throws if a key has no value. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{([A-Za-z]+)\}/g, (_m, key: string) => {
    if (!Object.prototype.hasOwnProperty.call(values, key)) throw new Error(`Unknown template key: ${key}`)
    return values[key]
  })
}

/**
 * The general helper's instructions. The site asks nothing about the user: the instructions
 * tell the helper to get to know them in the first chat and keep learning as they talk.
 */
export function assemble(setup: Setup): Assembled {
  if (!setup.body) throw new Error('Cannot assemble: no body type')
  const name = cleanText(setup.name, NAME_MAX)
  if (!name) throw new Error('Cannot assemble: no name')

  const vals = { name, version: TEMPLATE_VERSION }
  const bullets = (ls: string[]) => ls.map((l) => `- ${l}`)

  const identity = fill(COMMON.identity[setup.body], vals)
  const p = setup.personality
  const personality = [PERSONALITY.tone[p.tone], PERSONALITY.length[p.length], PERSONALITY.directness[p.directness]].join(' ')
  const learning = [COMMON.labels.learning, ...bullets(COMMON.learning)].join('\n')

  const rawLines = cleanText(setup.neverDo, NEVER_DO_MAX, { multiline: true })
    .split('\n')
    .filter((l) => l !== '')
  // At most MAX_NEVER_LINES lines; extra lines join the last kept line.
  const neverLines =
    rawLines.length > MAX_NEVER_LINES
      ? [...rawLines.slice(0, MAX_NEVER_LINES - 1), rawLines.slice(MAX_NEVER_LINES - 1).join(' ')]
      : rawLines
  const neverDo = neverLines.length ? [COMMON.labels.neverDo, ...bullets(neverLines)].join('\n') : null
  const rules = [COMMON.labels.rules, ...bullets(COMMON.rules.map((r) => fill(r, vals)))].join('\n')
  const first = `${COMMON.labels.firstMessage} ${fill(COMMON.firstMessage, vals)}`
  const footer = fill(COMMON.footer, vals)

  const instructions = [identity, COMMON.does, personality, learning, neverDo, rules, first, footer]
    .filter((b) => b !== null)
    .join('\n\n')
  if (instructions.length > MAX_CHARS) {
    throw new Error(`Instructions are ${instructions.length} characters; shorten the template wording`)
  }
  return { instructions, firstUserMessage: fill(COMMON.firstUserMessage, vals) }
}

/** assemble() that returns null instead of throwing when the body or name is missing. */
export function tryAssemble(setup: Setup): Assembled | null {
  try {
    return assemble(setup)
  } catch {
    return null
  }
}
