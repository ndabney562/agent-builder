import { expect, test } from '@playwright/test'
import { SAVE_BLOCKED_NOTE } from '../src/flow/copy.ts'
import { progress, walkTo } from './helpers.ts'

const STORAGE_KEY = 'agentbuilder:v1'

test('when saving is blocked, the note shows and the flow still reaches step 9', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  // String form: the e2e tsconfig has no DOM types.
  await page.addInitScript(
    "Storage.prototype.setItem = function () { throw new DOMException('Saving is blocked', 'QuotaExceededError') }",
  )

  await walkTo(page, 9)
  await expect(progress(page, 9)).toBeVisible()
  await expect(page.getByText(SAVE_BLOCKED_NOTE)).toBeVisible()
  expect(errors).toEqual([])
})

test('stored corrupt JSON opens the app at step 1', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/')
  await page.evaluate(`localStorage.setItem(${JSON.stringify(STORAGE_KEY)}, '{"version":1,"step":7,')`)
  await page.reload()
  await expect(progress(page, 1)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hatch my helper' })).toBeVisible()
  expect(errors).toEqual([])
})

test('?breakCreature=1 shows the fallback picture and Next still works', async ({ page }) => {
  await walkTo(page, 6, undefined, undefined, { goto: '/?breakCreature=1' })
  const fallback = page.locator('.creature-preview img.creature-fallback')
  await expect(fallback).toBeVisible()
  await expect(fallback).toHaveAttribute('src', /\/fallback\/robot\.svg$/)
  await expect(page.locator('.creature-preview svg.creature')).toHaveCount(0)

  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(progress(page, 7)).toBeVisible()
  await expect(fallback).toBeVisible()
})
