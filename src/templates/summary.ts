import { ANSWER_MAX } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup } from '../core/types'
import { JOBS } from './schema'

const TONE = { playful: 'Playful', middle: 'Friendly', serious: 'Serious' } as const
const LENGTH = { brief: 'keeps answers short', middle: 'gives answers of a medium size', detailed: 'gives detailed answers' } as const
const DIRECT = { gentle: 'is gentle', middle: 'is straightforward', blunt: 'tells it like it is' } as const

/** Turn the job's "You do X for the user" line into "It will do X for you". */
function describeJob(does: string): string {
  const text = does
    .replace(/^You /, '')
    .replace(/\bthe user's\b/g, 'your')
    .replace(/\bthe user\b/g, 'you')
    .replace(/\btheir\b/g, 'your')
    .replace(/\bthem\b/g, 'you')
    .replace(/\{[A-Za-z]+\}/g, '')
    .trim()
  return `It will ${text.charAt(0).toLowerCase()}${text.slice(1)}`
}

/** Plain-English bullets for the review step. Never quotes the user's own text. */
export function summarize(setup: Setup): string[] {
  const job = setup.job ? JOBS[setup.job] : null
  const p = setup.personality
  const stored = (setup.job && setup.about[setup.job]) || {}
  const known = Object.values(stored).filter((v) => cleanText(v, ANSWER_MAX) !== '').length
  const hasNever = cleanText(setup.neverDo, 200, { multiline: true }) !== ''
  return [
    job ? describeJob(job.does) : 'It will help you once you pick a job',
    `${TONE[p.tone]}, ${LENGTH[p.length]}, and ${DIRECT[p.directness]}`,
    known > 0 ? `Knows ${known} ${known === 1 ? 'thing' : 'things'} about you` : 'You can add things about you later',
    hasNever ? 'Will avoid what you listed' : "No extra don'ts yet",
  ]
}
