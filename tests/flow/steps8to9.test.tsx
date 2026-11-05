import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { track } from '../../src/analytics/track'
import { renderPng } from '../../src/character/exportPng'
import { newSetup } from '../../src/core/constants'
import type { Setup } from '../../src/core/types'
import { STORAGE_KEY } from '../../src/state/persist'
import { assemble } from '../../src/templates/assemble'

vi.mock('../../src/analytics/track', () => ({ track: vi.fn(), initAnalytics: vi.fn() }))
const trackMock = vi.mocked(track)
vi.mock('../../src/character/exportPng', () => ({ renderPng: vi.fn() }))
const renderPngMock = vi.mocked(renderPng)

const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
function stubClipboard(value: unknown) {
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true })
}

function renderAt(overrides: Partial<Setup> = {}) {
  const setup: Setup = { ...newSetup(), ...overrides }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(setup))
  return render(<App />)
}
const saved = (): Setup | null => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Setup | null

const base = { app: 'chatgpt', body: 'blob', name: 'Juno', look: { ...newSetup().look, color: '#2f6fe0' } } as const
const at8 = { ...base, step: 8, furthestStep: 8, stage: 'grown' } as const
const at9 = { ...base, step: 9, furthestStep: 9, stage: 'ready' } as const

beforeEach(() => {
  localStorage.clear()
  trackMock.mockClear()
  window.history.replaceState(null, '', '/')
})
afterEach(() => {
  cleanup()
  if (original) Object.defineProperty(navigator, 'clipboard', original)
  else delete (navigator as unknown as Record<string, unknown>).clipboard
})

describe('step 8: take it home', () => {
  it('Download picture draws the Ready form without changing the saved stage', async () => {
    const user = userEvent.setup()
    renderPngMock.mockReset()
    renderPngMock.mockResolvedValue(new Blob(['x'], { type: 'image/png' }))
    const createObjectURL = vi.fn(() => 'blob:x')
    const revokeObjectURL = vi.fn()
    Object.assign(URL, { createObjectURL, revokeObjectURL })
    renderAt(at8)
    expect(document.querySelector('.creature-preview svg.creature')).toHaveAttribute('data-stage', 'grown')
    await user.click(screen.getByRole('button', { name: 'Keep your creature' }))
    await user.click(screen.getByRole('button', { name: 'Download picture' }))
    await waitFor(() => expect(renderPngMock).toHaveBeenCalledTimes(1))
    const [svg, size] = renderPngMock.mock.calls[0]
    expect(size).toBe(512)
    expect(svg).toHaveAttribute('data-stage', 'ready')
    expect(svg.querySelector('[data-layer="badge"]')).not.toBeNull()
    expect(svg.querySelector('[data-layer="glow"]')).not.toBeNull()
    expect(saved()?.stage).toBe('grown')
  })

  it('opens one task at a time; Next opens the following one', async () => {
    const user = userEvent.setup()
    renderAt(at8)
    expect(screen.getByRole('button', { name: 'Create the project' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByRole('button', { name: 'Copy instructions' })).toBeNull()
    expect(screen.getByText(/Example screens use a helper called Bob. Yours says Juno/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next: Paste the instructions' }))
    expect(screen.getByRole('button', { name: 'Create the project' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: 'Copy instructions' })).toBeInTheDocument()
    // Copy comes before the pictures in the paste task.
    const copy = screen.getByRole('button', { name: 'Copy instructions' })
    const pic = screen.getByRole('img', { name: /Edit instructions/ })
    expect(copy.compareDocumentPosition(pic) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    // Pictures open full size.
    expect(pic.closest('a')).toHaveAttribute('href', expect.stringContaining('howto/open-settings.png'))
  })

  it('shows the four sections in order, each with a lazy how-to picture', async () => {
    renderAt(at8)
    await userEvent.click(screen.getByRole('button', { name: 'Show all steps' }))
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings).toEqual(['Create the project', 'Paste the instructions', 'Say hi', 'Keep your creature'])
    expect(screen.getByText(/tap New project and name it Juno/)).toBeInTheDocument()
    expect(screen.getByText(/If it offers a color, pick the one closest to blue/)).toBeInTheDocument()
    const imgs = document.querySelectorAll('img[src*="howto/"]')
    expect(imgs.length).toBeGreaterThanOrEqual(3)
    for (const img of imgs) {
      expect(img).toHaveAttribute('loading', 'lazy')
      expect(img).toHaveAttribute('width')
      expect(img).toHaveAttribute('height')
      expect(img.getAttribute('alt')?.length ?? 0).toBeGreaterThan(10)
    }
    for (const name of ['Copy instructions', 'Copy first message', 'Download picture', 'Copy everything']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
  })

  it('Copy everything copies the backup with instructions and first message', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    stubClipboard({ writeText })
    renderAt(at8)
    await user.click(screen.getByRole('button', { name: 'Keep your creature' }))
    await user.click(screen.getByRole('button', { name: 'Copy everything' }))
    const text = writeText.mock.calls[0][0] as string
    const out = assemble({ ...newSetup(), ...at8 })
    expect(text).toContain(out.instructions)
    expect(text).toContain(out.firstUserMessage)
  })

  it('paste step names the phone menu item and the computer one', async () => {
    renderAt(at8)
    await userEvent.click(screen.getByRole('button', { name: 'Paste the instructions' }))
    expect(screen.getByText(/••• menu.*Edit instructions.*Project settings/)).toBeInTheDocument()
  })

  it('Looks different? counts once per open and shows the backup path', async () => {
    const user = userEvent.setup()
    renderAt(at8)
    const toggle = screen.getByRole('button', { name: 'Looks different?' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(trackMock).toHaveBeenCalledWith({ name: 'looks-different' })
    // Phones and computers reach custom instructions by different menus.
    expect(screen.getByText(/On a phone: .*Customize ChatGPT/)).toBeInTheDocument()
    expect(screen.getByText(/On a computer: .*Personalization.*Enable customization/)).toBeInTheDocument()
    expect(screen.getByText(/all your chats/)).toBeInTheDocument()
    await user.click(toggle)
    expect(trackMock.mock.calls.filter(([e]) => e.name === 'looks-different')).toHaveLength(1)
  })

  it('Next goes to step 9 and the stage becomes ready', async () => {
    const user = userEvent.setup()
    renderAt(at8)
    await user.click(screen.getByRole('button', { name: 'Say hi to Juno' }))
    expect(screen.getByText('Step 9 of 9')).toBeInTheDocument()
    expect(saved()?.stage).toBe('ready')
  })

  it('shows the privacy note', () => {
    renderAt(at8)
    expect(screen.getByText(/what you type into ChatGPT goes to OpenAI/)).toHaveTextContent('Never share passwords or account numbers.')
  })

  it('missing name shows a short message and a button back to that step instead of crashing', async () => {
    const user = userEvent.setup()
    renderAt({ ...at8, name: '   ' })
    expect(screen.queryByRole('button', { name: 'Copy instructions' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Go back and add a name' }))
    expect(screen.getByText('Step 4 of 9')).toBeInTheDocument()
  })
})

describe('step 9: first chat', () => {
  it('has Copy first message and It worked! counts it-worked', async () => {
    const user = userEvent.setup()
    renderAt(at9)
    expect(screen.getByRole('button', { name: 'Copy first message' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'It worked!' }))
    expect(trackMock).toHaveBeenCalledWith({ name: 'it-worked' })
    expect(screen.getByText(/Juno is home/)).toBeInTheDocument()
    expect(saved()?.worked).toBe(true)
  })

  it('remembers It worked after a reload', () => {
    renderAt({ ...at9, worked: true })
    expect(screen.getByRole('button', { name: 'It worked!' })).toBeDisabled()
    expect(screen.getByText(/Juno is home/)).toBeInTheDocument()
    expect(screen.getByText(/This device remembers/)).toBeInTheDocument()
  })

  it('thumbs up counts feedback-up and thanks', async () => {
    const user = userEvent.setup()
    renderAt(at9)
    await user.click(screen.getByRole('button', { name: 'This helped' }))
    expect(trackMock).toHaveBeenCalledWith({ name: 'feedback-up' })
    expect(screen.getByText(/Thanks/)).toBeInTheDocument()
  })

  it('thumbs down reveals three reasons; each counts feedback-down with its reason', async () => {
    const reasons = [
      ['ChatGPT looked different', 'looked-different'],
      ['Confusing step', 'confusing-step'],
      ["It didn't act right", 'didnt-act-right'],
    ] as const
    for (const [label, reason] of reasons) {
      const user = userEvent.setup()
      trackMock.mockClear()
      renderAt(at9)
      expect(screen.queryByRole('button', { name: label })).toBeNull()
      await user.click(screen.getByRole('button', { name: "This didn't help" }))
      for (const [l] of reasons) expect(screen.getByRole('button', { name: l })).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: label }))
      expect(trackMock).toHaveBeenCalledWith({ name: 'feedback-down', reason })
      expect(screen.getByText(/Thanks/)).toBeInTheDocument()
      cleanup()
    }
  })

  it('Start over and erase: Cancel keeps everything', async () => {
    const user = userEvent.setup()
    renderAt(at9)
    await user.click(screen.getByRole('button', { name: 'Start over and erase' }))
    const dialog = screen.getByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(screen.getByText('Step 9 of 9')).toBeInTheDocument()
    expect(saved()?.name).toBe('Juno')
  })

  it('Start over and erase: confirming wipes saved data and returns to step 1', async () => {
    const user = userEvent.setup()
    renderAt(at9)
    await user.click(screen.getByRole('button', { name: 'Start over and erase' }))
    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveAccessibleName()
    await user.click(within(dialog).getByRole('button', { name: 'Erase everything' }))
    expect(screen.getByText('Step 1 of 9')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
})
