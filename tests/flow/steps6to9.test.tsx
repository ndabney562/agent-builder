import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { track } from '../../src/analytics/track'
import { newSetup } from '../../src/core/constants'
import type { Setup } from '../../src/core/types'
import { JOBS } from '../../src/templates/schema'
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

const base = { app: 'chatgpt', body: 'blob', job: 'meal-planner', name: 'Juno', stage: 'sprout' } as const
const at6 = { ...base, step: 6, furthestStep: 6 } as const
const at7 = { ...base, step: 7, furthestStep: 7, stage: 'kid' } as const
const at8 = { ...base, step: 8, furthestStep: 8, stage: 'kid' } as const
const at9 = { ...base, step: 9, furthestStep: 9, stage: 'grown' } as const

const bounce = () => document.querySelector('svg.creature')?.getAttribute('style') ?? ''

beforeEach(() => {
  localStorage.clear()
  trackMock.mockClear()
  window.history.replaceState(null, '', '/')
})

describe('step 6', () => {
  it('has three labelled range sliders with end labels', () => {
    renderAt(at6)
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
    renderAt(at6)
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
    renderAt(at6)
    const slider = screen.getByRole('slider', { name: /playful or serious/i })
    expect(slider).toHaveAttribute('aria-valuetext', 'In the middle')
    fireEvent.change(slider, { target: { value: '0' } })
    expect(saved().personality.tone).toBe('playful')
    expect(bounce()).toContain('--bounce-duration: 0.8s')
    expect(slider).toHaveAttribute('aria-valuetext', 'Playful')
    fireEvent.change(slider, { target: { value: '2' } })
    expect(saved().personality.tone).toBe('serious')
    expect(slider).toHaveAttribute('aria-valuetext', 'Serious')
  })

  it('length and directness sliders map 0/1/2 to the arrays', () => {
    renderAt(at6)
    fireEvent.change(screen.getByRole('slider', { name: /brief or detailed/i }), { target: { value: '2' } })
    fireEvent.change(screen.getByRole('slider', { name: /gentle or blunt/i }), { target: { value: '0' } })
    expect(saved().personality.length).toBe('detailed')
    expect(saved().personality.directness).toBe('gentle')
  })

  it('Next moves to step 7 and the stage becomes kid', async () => {
    const user = userEvent.setup()
    renderAt(at6)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Step 7 of 11')).toBeInTheDocument()
    expect(saved().stage).toBe('kid')
  })
})

describe('step 7', () => {
  it('shows one part at a time as tabs, with a picture for every option', async () => {
    const user = userEvent.setup()
    renderAt(at7)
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
    renderAt(at7)
    screen.getByRole('tab', { name: 'Eyes' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Head' })).toHaveFocus()
    expect(screen.getByRole('radiogroup', { name: 'Head' })).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Color' })).toHaveFocus()
  })

  it('choosing options dispatches setLook and updates the live preview', async () => {
    const user = userEvent.setup()
    renderAt(at7)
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
    renderAt(at7)
    await user.click(screen.getByRole('tab', { name: 'Color' }))
    await user.click(screen.getByRole('radio', { name: 'Navy' }))
    expect(saved().look.color).toBe('#24346B')
    fireEvent.change(screen.getByLabelText('Any color'), { target: { value: '#ff0000' } })
    expect(saved().look.color).toBe('#ff0000')
  })

  it('Next moves to step 8 and keeps the kid stage', async () => {
    const user = userEvent.setup()
    renderAt(at7)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Step 8 of 11')).toBeInTheDocument()
    expect(saved().stage).toBe('kid')
  })
})

describe('step 8', () => {
  it('shows one field per question with maxLength 80, and never-do with 200', () => {
    renderAt(at8)
    for (const q of JOBS['meal-planner'].aboutQuestions) {
      const f = screen.getByLabelText(q.question)
      expect(f).toHaveAttribute('maxLength', '80')
      expect(f).toHaveAttribute('placeholder', q.placeholder)
    }
    expect(screen.getByLabelText('Never do this')).toHaveAttribute('maxLength', '200')
  })

  it('shows the privacy note', () => {
    renderAt(at8)
    expect(
      screen.getByText(
        'Heads up: what you paste into ChatGPT goes to OpenAI. To keep it out of training, turn off "Improve the model for everyone" in ChatGPT Settings → Data controls. Skip health details, passwords and account numbers.',
      ),
    ).toBeInTheDocument()
  })

  it('typing stores raw answers under the job and never-do text', async () => {
    const user = userEvent.setup()
    renderAt(at8)
    await user.type(screen.getByLabelText('How many people are you feeding?'), 'two')
    await user.type(screen.getByLabelText('Never do this'), 'No jokes')
    expect(saved().about['meal-planner']?.people).toBe('two')
    expect(saved().neverDo).toBe('No jokes')
  })

  it('Next works with every field empty and moves to grown', async () => {
    const user = userEvent.setup()
    renderAt(at8)
    const next = screen.getByRole('button', { name: 'Next' })
    expect(next).toBeEnabled()
    await user.click(next)
    expect(screen.getByText('Step 9 of 11')).toBeInTheDocument()
    expect(saved().stage).toBe('grown')
  })

  it('Skip also moves on', async () => {
    const user = userEvent.setup()
    renderAt(at8)
    await user.click(screen.getByRole('button', { name: 'Skip for now' }))
    expect(screen.getByText('Step 9 of 11')).toBeInTheDocument()
  })
})

describe('step 9', () => {
  const qs = JOBS['meal-planner'].aboutQuestions
  const worst = {
    ...at9,
    name: 'W'.repeat(20),
    personality: { tone: 'playful', length: 'detailed', directness: 'blunt' },
    about: { 'meal-planner': Object.fromEntries(qs.map((q) => [q.id, 'x'.repeat(80)])) },
    neverDo: 'n'.repeat(200),
  } as const

  it('shows summary bullets, no second creature', () => {
    renderAt(at9)
    expect(document.querySelectorAll('svg.creature')).toHaveLength(1)
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(screen.queryByText(/didn't fit/)).toBeNull()
  })

  it('lists answers that did not fit', () => {
    renderAt(worst)
    expect(screen.getByText("Some answers didn't fit and were left out:")).toBeInTheDocument()
    expect(screen.getByText('Budget')).toBeInTheDocument()
    expect(screen.getByText('Kitchen gear')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit answers' })).toBeInTheDocument()
  })

  it('Edit answers goes back to step 8', async () => {
    const user = userEvent.setup()
    renderAt({ ...worst, step: 8, furthestStep: 8 })
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Step 9 of 11')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Edit answers' }))
    expect(await screen.findByText('Step 8 of 11')).toBeInTheDocument()
  })

  it('does not crash when assemble would throw (no name)', () => {
    renderAt({ ...at9, name: '' })
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    expect(screen.queryByText(/didn't fit/)).toBeNull()
  })

  it('Next goes to step 10', async () => {
    const user = userEvent.setup()
    renderAt(at9)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Step 10 of 11')).toBeInTheDocument()
  })
})
