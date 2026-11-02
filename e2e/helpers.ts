import { expect, type Page } from '@playwright/test'

export const PHONE_WIDTH = 360

export const progress = (page: Page, n: number) => page.getByText(`Step ${n} of 11`, { exact: true })

/** The page is no wider than the screen, so nothing scrolls sideways. */
export async function noHorizontalScroll(page: Page) {
  // String form: the e2e tsconfig has no DOM types.
  const [scroll, client] = await page.evaluate<[number, number]>(
    '[document.documentElement.scrollWidth, document.documentElement.clientWidth]',
  )
  expect(scroll).toBeLessThanOrEqual(client)
}

export interface Walk {
  body: 'blob' | 'robot'
  /** Visible job card title, e.g. "Week planner". */
  job: string
  name: string
  /** About-you answers keyed by question text (exact label). */
  about?: Record<string, string>
}

export const DEFAULT_WALK: Walk = { body: 'robot', job: 'Study buddy', name: 'Juno' }

/**
 * Walks the flow from step 1 up to `target` (1–11) through the UI.
 * `onStep(n)` runs once each step n is on screen, before leaving it.
 */
export async function walkTo(
  page: Page,
  target: number,
  walk: Walk = DEFAULT_WALK,
  onStep?: (n: number) => Promise<void>,
  opts: { goto?: string } = {},
) {
  const at = async (n: number) => {
    await expect(progress(page, n)).toBeVisible()
    await onStep?.(n)
    return n >= target
  }

  await page.goto(opts.goto ?? '/')
  if (await at(1)) return
  await page.getByRole('button', { name: 'Start' }).click()

  if (await at(2)) return
  await page.getByRole('button', { name: /^ChatGPT/ }).click()

  if (await at(3)) return
  await page.getByRole('button', { name: new RegExp(`${walk.body} egg`, 'i') }).click()

  if (await at(4)) return
  await page.getByRole('button', { name: new RegExp(`^${walk.job}`) }).click()

  await expect(progress(page, 5)).toBeVisible()
  await page.getByLabel(/name/i).fill(walk.name)
  await onStep?.(5)
  if (5 >= target) return
  await page.getByRole('button', { name: 'Next' }).click()

  for (const n of [6, 7, 8, 9, 10]) {
    await expect(progress(page, n)).toBeVisible()
    if (n === 8) {
      for (const [question, answer] of Object.entries(walk.about ?? {})) {
        await page.getByLabel(question, { exact: true }).fill(answer)
      }
    }
    await onStep?.(n)
    if (n >= target) return
    await page.getByRole('button', { name: 'Next', exact: true }).click()
  }

  await at(11)
}
