import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { track } from '../../src/analytics/track'
import { newSetup } from '../../src/core/constants'
import type { Setup } from '../../src/core/types'
import { STORAGE_KEY } from '../../src/state/persist'

vi.mock('../../src/analytics/track', () => ({ track: vi.fn(), initAnalytics: vi.fn() }))
const trackMock = vi.mocked(track)

afterEach(() => cleanup())

function renderAt(overrides: Partial<Setup> = {}) {
  const setup: Setup = { ...newSetup(), ...overrides }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(setup))
  return render(<App />)
}
const saved = (): Setup => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Setup

const base = { app: 'chatgpt', body: 'blob', name: 'Juno', stage: 'sprout' } as const
const at5 = { ...base, step: 5, furthestStep: 5 } as const
const at6 = { ...base, step: 6, furthestStep: 6, stage: 'kid' } as const
const at7 = { ...base, step: 7, furthestStep: 7, stage: 'grown' } as const

const bounce = () => document.querySelector('svg.creature')?.getAttribute('style') ?? ''

beforeEach(() => {
  localStorage.clear()
  trackMock.mockClear()
  window.history.replaceState(null, '', '/')
})

describe('step 5: personality', () => {
  it('has three labelled range sliders with end labels', () => {
    renderAt(at5)
    for (const name of [/playful or serious/i, /brief or detailed/i, /gentle or blunt/i]) {
      const s = screen.getByRole('slider', { name })
      expect(s).toHaveAttribute('min', '0')
      expect(s).toHaveAttribute('max', '2')
      expect(s).toHaveAttribute('step', '1')
    }
    for (const w of ['Playful', 'Serious', 'Brief', 'Detailed', 'Gentle', 'Blunt']) {
      expect(screen.getByText(w)).toBeInTheDocument()
    }
  })

  it('gentle or blunt slider changes the face on the creature, without changing the stage', () => {
    renderAt(at5)
    const preview = () => document.querySelector('.creature-preview svg.creature')
    expect(preview()).toHaveAttribute('data-stage', 'sprout')
    const face = () => {
      const brows = preview()?.querySelector('[data-layer="brows"]')
      const mouth = preview()?.querySelector('[data-layer="mouth"]')
      expect(brows).not.toBeNull()
      expect(mouth).not.toBeNull()
      return `${brows?.innerHTML}|${mouth?.innerHTML}`
    }
    const before = face()
    fireEvent.change(screen.getByRole('slider', { name: /gentle or blunt/i }), { target: { value: '2' } })
    expect(face()).not.toBe(before)
    expect(preview()).toHaveAttribute('data-stage', 'sprout')
    expect(saved().stage).toBe('sprout')
  })

  it('tone slider to 0 stores playful, speeds the bounce and updates aria-valuetext', () => {
    renderAt(at5)
    const slider = screen.getByRole('slider', { name: /playful or serious/i })
    expect(slider).toHaveAttribute('aria-valuetext', 'Balanced')
    fireEvent.change(slider, { target: { value: '0' } })
    expect(saved().personality.tone).toBe('playful')
    expect(bounce()).toContain('--bounce-duration: 0.8s')
    expect(slider).toHaveAttribute('aria-valuetext', 'Playful')
    fireEvent.change(slider, { target: { value: '2' } })
    expect(saved().personality.tone).toBe('serious')
    expect(slider).toHaveAttribute('aria-valuetext', 'Serious')
  })

  it('length and directness sliders map 0/1/2 to the arrays', () => {
    renderAt(at5)
    fireEvent.change(screen.getByRole('slider', { name: /brief or detailed/i }), { target: { value: '2' } })
    fireEvent.change(screen.getByRole('slider', { name: /gentle or blunt/i }), { target: { value: '0' } })
    expect(saved().personality.length).toBe('detailed')
    expect(saved().personality.directness).toBe('gentle')
  })

  it('has an optional never-do box, limited to 200 characters, that saves as you type', async () => {
    const user = userEvent.setup()
    renderAt(at5)
    const box = screen.getByLabelText('Never do this (optional)')
    expect(box).toHaveAttribute('maxLength', '200')
    await user.type(box, 'No jokes')
    expect(saved().neverDo).toBe('No jokes')
  })

  it('asks nothing about the user', () => {
    renderAt(at5)
    expect(screen.getAllByRole('textbox')).toHaveLength(1)
  })

  it('Dress Juno moves to step 6 and the stage becomes kid', async () => {
    const user = userEvent.setup()
    renderAt(at5)
    await user.click(screen.getByRole('button', { name: 'Dress Juno' }))
    expect(screen.getByText('Step 6 of 9')).toBeInTheDocument()
    expect(saved().stage).toBe('kid')
  })
})

describe('step 6: look', () => {
  it('shows one part at a time as tabs, with a picture for every option', async () => {
    const user = userEvent.setup()
    renderAt(at6)
    const tabs = screen.getAllByRole('tab').map((t) => t.textContent)
    expect(tabs).toEqual(['Eyes', 'Head', 'Tail', 'Pattern', 'Accessory', 'Color'])
    expect(screen.getByRole('tab', { name: 'Eyes' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('radiogroup')).toHaveLength(1)
    expect(screen.getByRole('radiogroup', { name: 'Eyes' }).querySelectorAll('svg.creature-thumb')).toHaveLength(6)
    await user.click(screen.getByRole('tab', { name: 'Accessory' }))
    expect(screen.getByRole('radiogroup', { name: 'Accessory' }).querySelectorAll('svg.creature-thumb')).toHaveLength(9)
  })

  it('arrow keys move between parts', async () => {
    const user = userEvent.setup()
    renderAt(at6)
    screen.getByRole('tab', { name: 'Eyes' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Head' })).toHaveFocus()
    expect(screen.getByRole('radiogroup', { name: 'Head' })).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Color' })).toHaveFocus()
  })

  it('choosing options dispatches setLook and updates the live preview', async () => {
    const user = userEvent.setup()
    renderAt(at6)
    await user.click(screen.getByRole('radio', { name: 'Sleepy eyes' }))
    await user.click(screen.getByRole('tab', { name: 'Head' }))
    await user.click(screen.getByRole('radio', { name: 'Cat ears' }))
    await user.click(screen.getByRole('tab', { name: 'Pattern' }))
    await user.click(screen.getByRole('radio', { name: 'Spots' }))
    expect(saved().look.eyes).toBe('sleepy')
    expect(saved().look.head).toBe('cat-ears')
    expect(saved().look.pattern).toBe('spots')
    await user.click(screen.getByRole('tab', { name: 'Head' }))
    expect(screen.getByRole('radio', { name: 'Cat ears' })).toBeChecked()
    expect(document.querySelector('.creature-preview svg.creature')?.getAttribute('aria-label')).toMatch(/cat ears/)
  })

  it('color swatches and the any-color picker update the look', async () => {
    const user = userEvent.setup()
    renderAt(at6)
    await user.click(screen.getByRole('tab', { name: 'Color' }))
    await user.click(screen.getByRole('radio', { name: 'Navy' }))
    expect(saved().look.color).toBe('#24346B')
    fireEvent.change(screen.getByLabelText('Any color'), { target: { value: '#ff0000' } })
    expect(saved().look.color).toBe('#ff0000')
  })

  it('Next moves to step 7 and the stage becomes grown', async () => {
    const user = userEvent.setup()
    renderAt(at6)
    await user.click(screen.getByRole('button', { name: 'Meet Juno' }))
    expect(screen.getByText('Step 7 of 9')).toBeInTheDocument()
    expect(saved().stage).toBe('grown')
    expect(screen.getByRole('status')).toHaveTextContent('Juno has a new look!')
  })
})

describe('step 7: meet', () => {
  it('shows summary bullets, no second creature', () => {
    renderAt(at7)
    expect(document.querySelectorAll('svg.creature')).toHaveLength(1)
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(screen.getByText('Starts out knowing nothing about you, and gets to know you as you chat')).toBeInTheDocument()
  })

  it('introduces itself by name', () => {
    renderAt(at7)
    expect(screen.getByText("Hi, I'm Juno! I can help with anything, and I'll get to know you as we chat.")).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What Juno will do' })).toBeInTheDocument()
  })

  it('does not crash with no name', () => {
    renderAt({ ...at7, name: '' })
    expect(screen.getByRole('heading', { name: 'Meet your helper' })).toBeInTheDocument()
  })

  it('Next goes to step 8', async () => {
    const user = userEvent.setup()
    renderAt(at7)
    await user.click(screen.getByRole('button', { name: 'Take Juno home' }))
    expect(screen.getByText('Step 8 of 9')).toBeInTheDocument()
  })
})
