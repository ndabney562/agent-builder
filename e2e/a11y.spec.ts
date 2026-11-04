import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { settle, walkTo, type Walk } from './helpers.ts'

const WALK: Walk = {
  body: 'blob',
  job: 'Week planner',
  name: 'Pip',
  about: { 'How long is a typical shift?': '8 hours' },
}

// String form: the e2e tsconfig has no DOM types.
const animationNames = (page: Page, selector: string) =>
  page.evaluate<string[]>(
    `[...document.querySelectorAll(${JSON.stringify(selector)})].map((el) => getComputedStyle(el).animationName)`,
  )

test('no serious or critical axe violations on any of the 11 steps', async ({ page }) => {
  const found: Record<number, string[]> = {}
  await walkTo(page, 11, WALK, async (n) => {
    await settle(page)
    const { violations } = await new AxeBuilder({ page }).analyze()
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    if (bad.length > 0) {
      found[n] = bad.map((v) => `${v.id} [${v.impact}]: ${v.nodes.map((node) => node.target.join(' ')).join(' | ')}`)
    }
  })
  expect(found).toEqual({})
})

test('reduced motion stops the creature bounce', async ({ page }) => {
  await walkTo(page, 4, WALK)
  // Without the setting the bounce runs, so the check below is not vacuous.
  expect(await animationNames(page, '.creature-preview .creature-bob')).toEqual(['creature-bounce'])

  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await animationNames(page, '.creature-preview .creature-bob')).toEqual(['none'])
  // Steps appear without the slide-in, and parts without the fade.
  expect(await animationNames(page, '.step > *')).toEqual(['none'])
  expect(await page.evaluate<string>("getComputedStyle(document.querySelector('.growth-fill')).transitionDuration")).toBe('0s')
  expect(new Set(await animationNames(page, '.creature-preview .creature-in'))).toEqual(new Set(['none']))

  // The eggs on step 3 hold still too.
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.locator('.egg-btn .creature-bob').first()).toBeVisible()
  expect(await animationNames(page, '.egg-btn .creature-bob')).toEqual(['none', 'none'])
})
