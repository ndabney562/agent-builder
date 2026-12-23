import { colorName } from '../character/colorName'
import { LOOK_LABELS } from '../character/lookLabels'
import { NAME_MAX, NEVER_DO_MAX } from '../core/constants'
import { cleanText } from '../core/clean'
import type { Setup } from '../core/types'
import type { Assembled } from './assemble'

const TONE = { playful: 'Playful', middle: 'Friendly', serious: 'Serious' } as const
const LENGTH = { brief: 'keeps answers short', middle: 'gives answers of a medium size', detailed: 'gives detailed answers' } as const
const DIRECT = { gentle: 'is gentle', middle: 'is straightforward', blunt: 'tells it like it is' } as const

/** Plain-English bullets for the review step. Never quotes the user's own text. */
export function summarize(setup: Setup): string[] {
  const p = setup.personality
  const hasNever = cleanText(setup.neverDo, NEVER_DO_MAX, { multiline: true }) !== ''
  return [
    'Helps with anything you ask: planning, writing, learning and everyday questions',
    'Starts out knowing nothing about you, and gets to know you as you chat',
    `${TONE[p.tone]}, ${LENGTH[p.length]}, and ${DIRECT[p.directness]}`,
    hasNever ? 'Will avoid what you listed' : "No extra don'ts yet",
  ]
}

const STOP_WORDS = {
  tone: { playful: 'Playful', middle: 'Balanced', serious: 'Serious' },
  length: { brief: 'Brief', middle: 'Medium', detailed: 'Detailed' },
  directness: { gentle: 'Gentle', middle: 'Honest', blunt: 'Blunt' },
} as const
const BODY_WORDS = { blob: 'Blob', robot: 'Robot' } as const

/** What the helper says about itself on the meet step, in its own voice. */
export function introLine(setup: Setup): string {
  const name = cleanText(setup.name, NAME_MAX)
  const hi = name ? `Hi, I'm ${name}!` : 'Hi there!'
  return `${hi} I can help with anything, and I'll get to know you as we chat.`
}

/** Plain-text "copy everything" backup: who it is, how it looks, then the full instructions and first message. */
export function buildBackup(setup: Setup, out: Assembled): string {
  const name = cleanText(setup.name, NAME_MAX)
  const p = setup.personality
  const l = setup.look
  return [
    `${name} (made with Agent.Builder)`,
    '',
    `Body: ${setup.body ? BODY_WORDS[setup.body] : 'Not picked'}`,
    'Personality:',
    `- Tone: ${STOP_WORDS.tone[p.tone]}`,
    `- Answer length: ${STOP_WORDS.length[p.length]}`,
    `- Directness: ${STOP_WORDS.directness[p.directness]}`,
    'Look:',
    `- Eyes: ${LOOK_LABELS.eyes[l.eyes]}`,
    `- Head: ${LOOK_LABELS.head[l.head]}`,
    `- Tail: ${LOOK_LABELS.tail[l.tail]}`,
    `- Pattern: ${LOOK_LABELS.pattern[l.pattern]}`,
    `- Color: ${colorName(l.color)} (${l.color})`,
    `- Accessory: ${LOOK_LABELS.accessory[l.accessory]}`,
    '',
    '--- Instructions ---',
    out.instructions,
    '',
    '--- First message ---',
    out.firstUserMessage,
    '',
  ].join('\n')
}
