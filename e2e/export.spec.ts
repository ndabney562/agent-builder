import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'

const progress = (page: Page, n: number) => page.getByText(`Step ${n} of 9`, { exact: true })

// Imported at run time with a non-literal path so `tsc` (node config, nodenext) does not
// type-check the browser source tree; Playwright transpiles it like any test file.
type Assemble = (setup: unknown) => { instructions: string; firstUserMessage: string }
async function loadAssemble(): Promise<Assemble> {
  const path = fileURLToPath(new URL('../src/templates/assemble.ts', import.meta.url))
  const mod = (await import(path)) as { assemble: Assemble }
  return mod.assemble
}

/** Width and height from a PNG's IHDR chunk. */
function pngSize(bytes: Buffer): { width: number; height: number } {
  expect(bytes.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  expect(bytes.subarray(12, 16).toString('ascii')).toBe('IHDR')
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

async function walkToStep8(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Hatch my helper' }).click()
  await expect(progress(page, 2)).toBeVisible()
  await page.getByRole('button', { name: 'Continue with ChatGPT' }).click()
  await expect(progress(page, 3)).toBeVisible()
  await page.getByRole('button', { name: /robot egg/i }).click()
  await expect(progress(page, 4)).toBeVisible()
  await page.getByLabel(/name/i).fill('Juno')
  await page.getByRole('button', { name: 'Give it a personality' }).click()
  for (const n of [5, 6, 7]) {
    await expect(progress(page, n)).toBeVisible()
    await page.locator('main .btn-next').click()
  }
  await expect(progress(page, 8)).toBeVisible()
  // Tasks open one at a time; open them all so every button is on the page.
  await page.getByRole('button', { name: 'Show all steps' }).click()
}

test('android: picture downloads as Juno.png at 512x512, copy matches, erase wipes everything', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'android', 'download and clipboard checks run on the android project')
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])

  await walkToStep8(page)

  // Picture download
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download picture' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('Juno.png')
  const file = await download.path()
  const png = await readFile(file)
  expect(pngSize(png)).toEqual({ width: 512, height: 512 })
  // A blank 512x512 PNG compresses to well under this; a drawn creature does not.
  expect(png.length).toBeGreaterThan(5000)

  // Copy instructions matches assemble() of what the site saved
  await page.getByRole('button', { name: 'Copy instructions' }).click()
  await expect(page.getByText('Copied!')).toBeVisible()
  const copied = await page.evaluate<string>('navigator.clipboard.readText()')
  const raw = await page.evaluate<string | null>("localStorage.getItem('agentbuilder:v1')")
  expect(raw).not.toBeNull()
  const assemble = await loadAssemble()
  const expected = assemble(JSON.parse(raw ?? 'null')).instructions
  expect(copied).toBe(expected)
  expect(copied.endsWith('[general v2.0]')).toBe(true)

  // First chat, then confirm dialog Tab trap, Escape dismiss, and erase
  await page.getByRole('button', { name: 'Say hi to Juno' }).click()
  await expect(progress(page, 9)).toBeVisible()
  const eraseBtn = page.getByRole('button', { name: 'Start over and erase' })
  await eraseBtn.click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(true)
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  if (info.project.name === 'android') {
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Erase everything' })).toBeFocused()
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab')
      const outsideFocus = await page.evaluate<boolean>(
        "(() => { const a = document.activeElement; return Boolean(a && a !== document.body && !a.closest('dialog')) })()",
      )
      expect(outsideFocus).toBe(false)
    }
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(eraseBtn).toBeFocused()

  await eraseBtn.click()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Erase everything' }).click()
  await expect(progress(page, 1)).toBeVisible()
  expect(await page.evaluate<string | null>("localStorage.getItem('agentbuilder:v1')")).toBeNull()
  expect(errors).toEqual([])
})

test('iphone: Download picture shows the full-screen picture with "Press and hold to save"', async ({ page }, info) => {
  test.skip(info.project.name !== 'iphone', 'iOS-only save path')
  await walkToStep8(page)
  const downloadBtn = page.getByRole('button', { name: 'Download picture' })
  await downloadBtn.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(true)
  await expect(dialog.getByText('Press and hold to save')).toBeVisible()
  const img = dialog.getByRole('img')
  await expect(img).toBeVisible()
  expect(await img.evaluate((el) => (el as unknown as { naturalWidth: number }).naturalWidth)).toBe(512)
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toBeHidden()

  // Backdrop click light-dismisses on WebKit/Safari
  await downloadBtn.click()
  await expect(dialog).toBeVisible()
  await page.mouse.click(2, 2)
  await expect(dialog).toBeHidden()
})

test('steps 8 and 9 have no horizontal scroll at width 360', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await walkToStep8(page)
  const width = () => page.evaluate<number>('document.documentElement.scrollWidth')
  expect(await width()).toBeLessThanOrEqual(360)
  await page.getByRole('button', { name: 'Looks different?' }).click()
  expect(await width()).toBeLessThanOrEqual(360)
  await page.getByRole('button', { name: 'Say hi to Juno' }).click()
  await expect(progress(page, 9)).toBeVisible()
  await page.getByRole('button', { name: "This didn't help" }).click()
  expect(await width()).toBeLessThanOrEqual(360)
})
