import { describe, expect, it } from 'vitest'
import { pictureFileName } from '../../src/ui/picture'
import { isIOS } from '../../src/ui/platform'

const nav = (userAgent: string, platform = '', maxTouchPoints = 0) => ({ userAgent, platform, maxTouchPoints })

describe('isIOS', () => {
  it.each([
    ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'],
    ['iPad (old UA)', 'Mozilla/5.0 (iPad; CPU OS 12_0 like Mac OS X) AppleWebKit/605.1.15'],
    ['iPod', 'Mozilla/5.0 (iPod touch; CPU iPhone OS 12_0 like Mac OS X)'],
  ])('true for %s', (_n, ua) => {
    expect(isIOS(nav(ua))).toBe(true)
  })

  it('true for iPadOS that reports itself as a Mac with touch', () => {
    expect(isIOS(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 'MacIntel', 5))).toBe(true)
  })

  it('false for a desktop Mac with no touch', () => {
    expect(isIOS(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 0))).toBe(false)
  })

  it('false for Android and Windows', () => {
    expect(isIOS(nav('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/130 Mobile', 'Linux armv8l', 5))).toBe(false)
    expect(isIOS(nav('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Win32', 10))).toBe(false)
  })

  it('false when fields are missing', () => {
    expect(isIOS({})).toBe(false)
  })
})

describe('pictureFileName', () => {
  it('uses the cleaned name', () => {
    expect(pictureFileName('  Juno ')).toBe('Juno.png')
  })
  it('drops characters file systems reject and falls back when nothing is left', () => {
    expect(pictureFileName('a/b:c?')).toBe('abc.png')
    expect(pictureFileName('///')).toBe('creature.png')
    expect(pictureFileName('')).toBe('creature.png')
  })
})
