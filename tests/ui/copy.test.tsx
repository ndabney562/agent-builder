import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { track } from '../../src/analytics/track'
import { newSetup } from '../../src/core/constants'
import type { Setup } from '../../src/core/types'
import { STORAGE_KEY } from '../../src/state/persist'
import { assemble } from '../../src/templates/assemble'
import { CopyButton } from '../../src/ui/CopyButton'
import { copyText } from '../../src/ui/copy'

vi.mock('../../src/analytics/track', () => ({ track: vi.fn(), initAnalytics: vi.fn() }))
const trackMock = vi.mocked(track)

const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
function stubClipboard(value: unknown) {
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true })
}

beforeEach(() => {
  localStorage.clear()
  trackMock.mockClear()
  window.history.replaceState(null, '', '/')
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  if (original) Object.defineProperty(navigator, 'clipboard', original)
  else delete (navigator as unknown as Record<string, unknown>).clipboard
})

describe('copyText', () => {
  it('returns true when writeText resolves', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    stubClipboard({ writeText })
    await expect(copyText('hi')).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith('hi')
  })
  it('returns false when the clipboard is missing', async () => {
    stubClipboard(undefined)
    await expect(copyText('hi')).resolves.toBe(false)
  })
  it('returns false when writeText rejects', async () => {
    stubClipboard({ writeText: vi.fn().mockRejectedValue(new Error('denied')) })
    await expect(copyText('hi')).resolves.toBe(false)
  })
  it('returns false when writeText throws synchronously', async () => {
    stubClipboard({ writeText: () => { throw new Error('nope') } })
    await expect(copyText('hi')).resolves.toBe(false)
  })
})

describe('CopyButton', () => {
  it('shows Copied! then clears it after about 2 seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    // After setup: user-event installs its own clipboard stub.
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) })
    const onCopied = vi.fn()
    render(<CopyButton text="hello" label="Copy it" onCopied={onCopied} />)
    await user.click(screen.getByRole('button', { name: 'Copy it' }))
    expect(await screen.findByText('Copied!')).toBeInTheDocument()
    expect(onCopied).toHaveBeenCalledTimes(1)
    await act(async () => { vi.advanceTimersByTime(2100) })
    expect(screen.queryByText('Copied!')).toBeNull()
  })

  it('falls back to a selected read-only text box and still calls onCopied', async () => {
    const user = userEvent.setup()
    stubClipboard(undefined)
    const onCopied = vi.fn()
    render(<CopyButton text={'line one\nline two'} label="Copy it" onCopied={onCopied} />)
    await user.click(screen.getByRole('button', { name: 'Copy it' }))
    const box = await screen.findByRole('textbox')
    expect(box).toHaveValue('line one\nline two')
    expect(box).toHaveAttribute('readonly')
    expect(document.activeElement).toBe(box)
    const el = box as HTMLTextAreaElement
    expect(el.selectionStart).toBe(0)
    expect(el.selectionEnd).toBe('line one\nline two'.length)
    expect(screen.getByText('Tap and hold to copy')).toBeInTheDocument()
    expect(onCopied).toHaveBeenCalledTimes(1)
  })
})

describe('step 8 Copy instructions', () => {
  const at10: Setup = {
    ...newSetup(),
    app: 'chatgpt', body: 'blob', name: 'Juno', stage: 'grown', step: 8, furthestStep: 8,
  }
  const renderAt10 = async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(at10))
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Paste the instructions' }))
  }

  it('with no clipboard, shows a text box holding the instructions and "Tap and hold to copy"', async () => {
    const user = userEvent.setup()
    stubClipboard(undefined)
    await renderAt10()
    await user.click(screen.getByRole('button', { name: 'Copy instructions' }))
    const box = await screen.findByRole('textbox')
    expect(box).toHaveValue(assemble(at10).instructions)
    expect(screen.getByText('Tap and hold to copy')).toBeInTheDocument()
  })

  it('with writeText resolving, shows Copied! and counts instructions-copied', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const user = userEvent.setup()
    stubClipboard({ writeText })
    await renderAt10()
    await user.click(screen.getByRole('button', { name: 'Copy instructions' }))
    expect(await screen.findByText('Copied!')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(assemble(at10).instructions)
    expect(trackMock).toHaveBeenCalledWith({ name: 'instructions-copied' })
  })
})
