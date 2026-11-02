import { expect, test, type Page } from '@playwright/test'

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
  await page.getByRole('button', { name: 'Start' }).click()

  await expect(progress(page, 2)).toBeVisible()
  await page.getByText('No ChatGPT account yet?').click()
  await check?.()
  await page.getByRole('button', { name: /^ChatGPT/ }).click()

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
