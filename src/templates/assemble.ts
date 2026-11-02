import { ANSWER_MAX, MAX_CHARS, NAME_MAX, NEVER_DO_MAX, TEMPLATE_VERSION } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup } from '../core/types'
import { COMMON, JOBS, PERSONALITY } from './schema'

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

  const neverLines = cleanText(setup.neverDo, NEVER_DO_MAX, { multiline: true })
    .split('\n')
    .filter((l) => l !== '')
  const neverDo = [
    COMMON.labels.neverDo,
    ...[...neverLines, ...job.guardrails, ...COMMON.universal.map((u) => fill(u, vals))].map((l) => `- ${l}`),
  ].join('\n')
  const first = `${COMMON.labels.firstMessage} ${fill(COMMON.firstMessage, vals)}`
  const footer = fill(COMMON.footer, vals)

  const build = (kept: typeof answers): string => {
    const about = kept.length
      ? [COMMON.labels.about, ...kept.map(({ q, a }) => `- ${q.label}: ${a}`)].join('\n')
      : null
    return [identity, does, personality, about, neverDo, first, footer].filter((b) => b !== null).join('\n\n')
  }

  const kept = [...answers]
  const droppedAnswerIds: string[] = []
  let instructions = build(kept)
  while (instructions.length > MAX_CHARS && kept.length > 0) {
    droppedAnswerIds.unshift(kept.pop()!.q.id)
    instructions = build(kept)
  }
  return { instructions, firstUserMessage: fill(COMMON.firstUserMessage, vals), droppedAnswerIds }
}
