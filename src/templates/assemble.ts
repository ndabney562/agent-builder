import { ANSWER_MAX, MAX_CHARS, NAME_MAX, NEVER_DO_MAX, TEMPLATE_VERSION } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup } from '../core/types'
import { COMMON, JOBS, PERSONALITY } from './schema'

/** Most never-do lines kept; keeps the fixed budget predictable. */
export const MAX_NEVER_LINES = 5

export interface Assembled {
  instructions: string
  firstUserMessage: string
  droppedAnswerIds: string[]
}

/** Replace {key} in a template string. Throws if a key has no value. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{([A-Za-z]+)\}/g, (_m, key: string) => {
    if (!Object.prototype.hasOwnProperty.call(values, key)) throw new Error(`Unknown template key: ${key}`)
    return values[key]
  })
}

export function assemble(setup: Setup): Assembled {
  if (!setup.body) throw new Error('Cannot assemble: no body type')
  if (!setup.job) throw new Error('Cannot assemble: no job')
  const name = cleanText(setup.name, NAME_MAX)
  if (!name) throw new Error('Cannot assemble: no name')

  const job = JOBS[setup.job]
  const jobTitle = job.title.toLowerCase()
  const vals = { name, jobTitle, firstQuestion: job.firstQuestion, version: TEMPLATE_VERSION }

  const identity = fill(COMMON.identity[setup.body], vals)
  const does = job.does
  const p = setup.personality
  const personality = [PERSONALITY.tone[p.tone], PERSONALITY.length[p.length], PERSONALITY.directness[p.directness]].join(' ')

  const stored = setup.about[setup.job] ?? {}
  const answers = job.aboutQuestions
    .map((q) => ({ q, a: cleanText(stored[q.id] ?? '', ANSWER_MAX) }))
    .filter((x) => x.a !== '')

  const rawLines = cleanText(setup.neverDo, NEVER_DO_MAX, { multiline: true })
    .split('\n')
    .filter((l) => l !== '')
  // At most MAX_NEVER_LINES lines; extra lines join the last kept line.
  const neverLines =
    rawLines.length > MAX_NEVER_LINES
      ? [...rawLines.slice(0, MAX_NEVER_LINES - 1), rawLines.slice(MAX_NEVER_LINES - 1).join(' ')]
      : rawLines
  const bullets = (ls: string[]) => ls.map((l) => `- ${l}`)
  const neverDo = neverLines.length ? [COMMON.labels.neverDo, ...bullets(neverLines)].join('\n') : null
  const rules = [
    COMMON.labels.rules,
    ...bullets([...job.guardrails, ...COMMON.universal.map((u) => fill(u, vals))]),
  ].join('\n')
  const first = `${COMMON.labels.firstMessage} ${fill(COMMON.firstMessage, vals)}`
  const footer = fill(COMMON.footer, vals)

  const build = (kept: typeof answers): string => {
    const about = kept.length
      ? [COMMON.labels.about, ...kept.map(({ q, a }) => `- ${q.label}: ${a}`)].join('\n')
      : null
    return [identity, does, personality, about, neverDo, rules, first, footer].filter((b) => b !== null).join('\n\n')
  }

  const kept = [...answers]
  const droppedAnswerIds: string[] = []
  let instructions = build(kept)
  while (instructions.length > MAX_CHARS && kept.length > 0) {
    droppedAnswerIds.unshift(kept.pop()!.q.id)
    instructions = build(kept)
  }
  if (instructions.length > MAX_CHARS) {
    throw new Error(`Instructions are ${instructions.length} characters even with no answers; shorten the template wording`)
  }
  return { instructions, firstUserMessage: fill(COMMON.firstUserMessage, vals), droppedAnswerIds }
}

/** assemble() that returns null instead of throwing when the body, job or name is missing. */
export function tryAssemble(setup: Setup): Assembled | null {
  try {
    return assemble(setup)
  } catch {
    return null
  }
}
