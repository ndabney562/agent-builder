import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { settle, stubCounts, walkTo } from './helpers.ts'

const progress = (page: Page, n: number) => page.getByText(`Step ${n} of 11`, { exact: true })

async function noHorizontalScroll(page: Page) {
  // String form: the e2e tsconfig has no DOM types.
  const width = await page.evaluate<number>('document.documentElement.scrollWidth')
  expect(width).toBeLessThanOrEqual(360)
}

async function walkToStep6(page: Page, check?: () => Promise<void>) {
  await page.goto('/')
  await expect(progress(page, 1)).toBeVisible()
  await check?.()
  await page.getByRole('button', { name: 'Hatch my helper' }).click()

  await expect(progress(page, 2)).toBeVisible()
  await page.getByText('No ChatGPT account yet?').click()
  await check?.()
  await page.getByRole('button', { name: 'Continue with ChatGPT' }).click()

  await expect(progress(page, 3)).toBeVisible()
  await check?.()
  await page.getByRole('button', { name: /robot egg/i }).click()

  await expect(progress(page, 4)).toBeVisible()
  await check?.()
  await page.getByRole('button', { name: /Study buddy/ }).click()

  await expect(progress(page, 5)).toBeVisible()
  await page.getByLabel(/name/i).fill('Juno')
  await check?.()
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(progress(page, 6)).toBeVisible()
  await check?.()
}

test('Start to step 6, phone back keeps the name, reload keeps the stage, back still works after reload', async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://localhost').origin
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))

  await walkToStep6(page)
  const creature = page.locator('svg.creature').first()
  const stageBefore = await creature.getAttribute('data-stage')
  expect(stageBefore).toBe('sprout')

  await page.goBack()
  await expect(progress(page, 5)).toBeVisible()
  await expect(page.getByLabel(/name/i)).toHaveValue('Juno')

  await page.reload()
  await expect(page.getByText(/^Step [56] of 11$/)).toBeVisible()
  expect(await page.locator('svg.creature').first().getAttribute('data-stage')).toBe(stageBefore)

  // Phone back after a reload still walks down the steps and stays on the site.
  await expect(progress(page, 5)).toBeVisible()
  for (const n of [4, 3, 2, 1]) {
    await page.goBack()
    await expect(progress(page, n)).toBeVisible()
    expect(new URL(page.url()).origin).toBe(origin)
  }
  expect(errors).toEqual([])
})

test('phone back walks down the steps and never leaves the site', async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://localhost').origin
  await walkToStep6(page)
  for (const n of [5, 4, 3, 2, 1]) {
    await page.goBack()
    await expect(progress(page, n)).toBeVisible()
    expect(new URL(page.url()).origin).toBe(origin)
  }
})

test('in-app Back goes to the previous step', async ({ page }) => {
  await walkToStep6(page)
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(progress(page, 5)).toBeVisible()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(progress(page, 4)).toBeVisible()
  await expect(page.getByRole('button', { name: /Study buddy/ })).toHaveAttribute('aria-pressed', 'true')
})

test('No horizontal scroll at width 360', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await walkToStep6(page, () => noHorizontalScroll(page))
})

test('A new tab with saved progress asks to continue; the welcome screen passes axe', async ({ page, context }) => {
  await walkTo(page, 6)
  const tab = await context.newPage()
  await tab.setViewportSize({ width: 360, height: 740 })
  await stubCounts(tab)
  await tab.goto('/')
  await expect(tab.getByRole('heading', { name: 'Welcome back!' })).toBeVisible()
  await expect(tab.getByText(/Juno is growing up and waiting for you/)).toBeVisible()
  await noHorizontalScroll(tab)
  await settle(tab)
  const { violations } = await new AxeBuilder({ page: tab }).analyze()
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])

  await tab.getByRole('button', { name: 'Continue' }).click()
  await expect(progress(tab, 6)).toBeVisible()
  // A reload in the same tab goes straight back to the step.
  await tab.reload()
  await expect(progress(tab, 6)).toBeVisible()
})

test('Start over on the welcome screen erases and opens step 1', async ({ page, context }) => {
  await walkTo(page, 4)
  const tab = await context.newPage()
  await stubCounts(tab)
  await tab.goto('/')
  await tab.getByRole('button', { name: 'Start over' }).click()
  await tab.getByRole('button', { name: 'Erase everything' }).click()
  await expect(progress(tab, 1)).toBeVisible()
  expect(await tab.evaluate<string | null>("localStorage.getItem('agentbuilder:v1')")).toBeNull()
})

test('the growth message floats over the creature and never moves the question', async ({ page }) => {
  await walkTo(page, 4)
  await page.getByRole('button', { name: /^Study buddy/ }).click()
  const title = page.getByRole('heading', { level: 2 })
  await expect(page.locator('.stage-up-pop')).toBeVisible()
  await settle(page)
  const during = (await title.boundingBox())!.y
  await expect(page.locator('.stage-up-pop')).toHaveCount(0, { timeout: 4000 })
  expect((await title.boundingBox())!.y).toBe(during)
})
