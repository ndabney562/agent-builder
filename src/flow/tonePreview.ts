import type { Personality } from '../core/types'

/** What the picked personality reads like, in plain words: "Playful · detailed answers · gentle". */
export function pickedLine(p: Personality): string {
  const tone = { playful: 'Playful', middle: 'Balanced tone', serious: 'Serious' }[p.tone]
  const length = { brief: 'short answers', middle: 'medium answers', detailed: 'detailed answers' }[p.length]
  const directness = { gentle: 'gentle', middle: 'honest', blunt: 'blunt' }[p.directness]
  return `${tone} · ${length} · ${directness}`
}

/** The question the sample reply answers. */
export const PREVIEW_QUESTION = 'Can you check my email to my boss?'

/**
 * A made-up sample reply, so people can hear the picked personality. Shown on the page only;
 * it is never part of the copied instructions.
 */
export function sampleReply(p: Personality): string {
  const opener = { playful: 'Ooh, happy to! ✨', middle: 'Happy to help.', serious: 'Certainly.' }[p.tone]
  const point = {
    gentle: 'It reads well already. One small idea: maybe start with your main point.',
    middle: 'Your main point is buried. Move it to the first line.',
    blunt: 'The opening is weak. Lead with your main point.',
  }[p.directness]
  const more = {
    brief: '',
    middle: ' Want me to rewrite the first line?',
    detailed: ' I can also tighten the middle, check the tone and suggest a clearer subject line. Want all three?',
  }[p.length]
  return `${opener} ${point}${more}`
}
