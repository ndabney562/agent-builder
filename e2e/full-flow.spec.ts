import { expect, test } from '@playwright/test'
import { noHorizontalScroll, PHONE_WIDTH, sentCounts, walkTo, type Walk } from './helpers.ts'

const WALKS: Record<string, Walk> = {
  iphone: {
    body: 'blob',
    job: 'Week planner',
    name: 'Pip',
    about: { 'How long is a typical shift?': '8 hours' },
  },
  android: {
    body: 'robot',
    job: 'Workout planner',
    name: 'Bolt',
    about: { 'What equipment do you have?': 'Two dumbbells' },
  },
}

test('all 11 steps end at the ready stage with no errors and no sideways scroll at 360 px', async ({ page }, info) => {
  const walk = WALKS[info.project.name]
  test.skip(!walk, `no walk defined for project ${info.project.name}`)
  if (!walk) return

  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`page: ${err.message}`))

  await page.setViewportSize({ width: PHONE_WIDTH, height: 740 })
  const seen: number[] = []
  await walkTo(page, 11, walk, async (n) => {
    seen.push(n)
    if (n === 1) expect(await page.evaluate<number>('document.documentElement.clientWidth')).toBe(PHONE_WIDTH)
    await noHorizontalScroll(page)
  })
  expect(seen).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])

  const creature = page.locator('.creature-preview svg.creature')
  await expect(creature).toHaveAttribute('data-stage', 'ready')
  await expect(page.getByRole('heading', { name: `Say hi to ${walk.name}` })).toBeVisible()

  // The about-you answer made it into what was saved.
  const raw = await page.evaluate<string | null>("localStorage.getItem('agentbuilder:v1')")
  for (const answer of Object.values(walk.about ?? {})) expect(raw).toContain(answer)

  // Counts (sent only where a GoatCounter code is built in) are whitelisted paths with no personal text.
  const counted = sentCounts.get(page) ?? []
  for (const path of counted) {
    expect(path).toMatch(/^(started|step-viewed\/(1[01]?|[2-9])|hatched\/(blob|robot)|job-picked\/[a-z-]+)$/)
  }
  if (process.env.BASE_URL) expect(counted).toContain('started')

  expect(errors).toEqual([])
})
