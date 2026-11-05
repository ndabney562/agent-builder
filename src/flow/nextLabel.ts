import { cleanText } from '../core/clean'
import { NAME_MAX } from '../core/constants'

/** The forward button says what comes next instead of a plain "Next". */
export function nextLabel(step: 4 | 5 | 6 | 7 | 8, rawName: string): string {
  const name = cleanText(rawName, NAME_MAX)
  const who = name || 'your helper'
  switch (step) {
    case 4: return 'Give it a personality'
    case 5: return name ? `Dress ${name}` : 'Pick its look'
    case 6: return `Meet ${who}`
    case 7: return `Take ${who} home`
    case 8: return `Say hi to ${who}`
  }
}
