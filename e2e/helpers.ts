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

/** Paths of every GoatCounter count the page sent, per page. */
export const sentCounts = new WeakMap<Page, string[]>()

/**
 * Answers GoatCounter's count endpoint locally, so test runs against the live site
 * never add to the real counts (or hit its rate limit), and records each counted path.
 */
export async function stubCounts(page: Page) {
  if (sentCounts.has(page)) return
  const paths: string[] = []
  sentCounts.set(page, paths)
  await page.route('https://*.goatcounter.com/count**', (route) => {
    paths.push(new URL(route.request().url()).searchParams.get('p') ?? '')
    return route.fulfill({ status: 204 })
  })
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

  await stubCounts(page)
  await page.goto(opts.goto ?? '/')
  if (await at(1)) return
  await page.getByRole('button', { name: 'Hatch my helper' }).click()

  if (await at(2)) return
  await page.getByRole('button', { name: 'Continue with ChatGPT' }).click()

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
        const input = page.getByLabel(question, { exact: true })
        // Later questions sit under "More about me".
        if (!(await input.isVisible())) await page.getByText(/^More about me/).click()
        await input.fill(answer)
      }
    }
    await onStep?.(n)
    if (n >= target) return
    await page.getByRole('button', { name: 'Next', exact: true }).click()
  }

  await at(11)
}

/** Waits for one-off animations (step slide-in, part fade-in) to end, e.g. before an axe scan. */
export async function settle(page: Page) {
  // String form: the e2e tsconfig has no DOM types.
  await page.evaluate(
    'Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished))',
  )
}
