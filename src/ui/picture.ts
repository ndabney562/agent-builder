import { cleanText } from '../core/clean'
import { NAME_MAX } from '../core/constants'

/** A safe file name: the creature's name without characters phones and computers reject. */
export function pictureFileName(name: string): string {
  // eslint-disable-next-line no-control-regex
  const safe = cleanText(name, NAME_MAX).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').trim()
  return `${safe || 'creature'}.png`
}
