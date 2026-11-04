import type { StepNumber } from '../core/types'

/** Short "what just happened" tips. Plain words only: see tests/flow/tips.test.ts for the banned list. */
export const TIPS: Record<StepNumber, string> = {
  1: 'Your helper is a set of plain-English instructions. Every choice you make here writes part of them.',
  2: 'Your helper lives inside an app you already use. At the end we give you everything to paste in.',
  3: 'The egg only changes how it looks. Looks never change what your helper says or does.',
  4: 'A name makes it feel like yours. Your helper will use this name when it talks to you.',
  5: 'Personality changes how it talks, not what it knows. Pick the middle if you are not sure.',
  6: 'Have fun here. Looks are just for you and never change what your helper says.',
  7: 'Your helper starts out knowing nothing about you. It learns as you chat, so you never fill in a form.',
  8: 'Your instructions go into a ChatGPT project. Your helper follows them only inside that project.',
  9: 'Your helper can be wrong. Check anything important, and come back here to change it anytime.',
}
