const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' })

export function cleanText(input: string, max: number, opts: { multiline?: boolean } = {}): string {
  const multiline = opts.multiline === true
  let s = input.normalize('NFC')
  s = s.replace(/\r\n?/g, '\n')
  // drop control characters (keep \n and \t for now)
  s = s.replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g, '')
  s = s.replace(/\{/g, '(').replace(/\}/g, ')')
  if (multiline) {
    s = s.replace(/[ \t]+/g, ' ')
    s = s.split('\n').map((l) => l.trim()).filter((l) => l !== '').join('\n')
  } else {
    s = s.replace(/[\s]+/g, ' ')
  }
  s = s.trim()
  if (s.length > max) {
    let out = ''
    for (const { segment } of segmenter.segment(s)) {
      if (out.length + segment.length > max) break
      out += segment
    }
    s = out.trim()
  }
  return s
}
