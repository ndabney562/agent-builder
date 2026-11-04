import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { track } from '../../src/analytics/track'
import { newSetup } from '../../src/core/constants'
import type { Setup } from '../../src/core/types'
import { stageUpLine } from '../../src/flow/stageUpLine'
import { HATCH_MS } from '../../src/flow/timing'
import { STORAGE_KEY } from '../../src/state/persist'
import { makeSetup } from '../helpers/makeSetup'

vi.mock('../../src/analytics/track', () => ({ track: vi.fn(), initAnalytics: vi.fn() }))

const trackMock = vi.mocked(track)

// Vitest runs without globals, so RTL's automatic cleanup is off.
afterEach(() => cleanup())

function renderAt(overrides: Partial<Setup> = {}) {
  const setup: Setup = { ...newSetup(), ...overrides }
  if (JSON.stringify(setup) !== JSON.stringify(newSetup())) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(setup))
  }
  return render(<App />)
}

function saved(): Setup {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Setup
}

const atStep3 = { step: 3, furthestStep: 3, app: 'chatgpt' } as const
const atStep4 = { ...atStep3, step: 4, furthestStep: 4, body: 'blob', stage: 'hatchling' } as const
const atStep5 = { ...atStep4, step: 5, furthestStep: 5, job: 'study-buddy', stage: 'sprout' } as const

describe('flow shell', () => {
  beforeEach(() => {
    localStorage.clear()
    trackMock.mockClear()
    window.history.replaceState(null, '', '/')
  })
  afterEach(() => vi.restoreAllMocks())

  it('the landing shows the egg, the promise and the hatch button', () => {
    renderAt()
    expect(document.querySelector('.landing-egg svg[data-stage="egg"]')).not.toBeNull()
    expect(screen.getByText('Free · about 10 minutes · lives in ChatGPT')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hatch my helper' })).toBeInTheDocument()
  })

  it('keeps the creature, its growth and its description in one labelled region', () => {
    renderAt(atStep5)
    const region = screen.getByRole('region', { name: 'Your creature' })
    expect(region.querySelector('.growth-path')).not.toBeNull()
    expect(region.querySelector('[role="status"]')).not.toBeNull()
    expect(region.querySelector('.creature-preview svg')).not.toBeNull()
  })

  it('shows the app name, progress and a tip', () => {
    renderAt()
    expect(screen.getByText('Agent.Builder')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 11')).toBeInTheDocument()
    expect(screen.getByRole('complementary')).toHaveTextContent(/^Tip: .+/)
  })

  it('tracks step-viewed for the current step', () => {
    renderAt(atStep5)
    expect(trackMock).toHaveBeenCalledWith({ name: 'step-viewed', step: 5 })
  })

  it('has no Back button on step 1, and one on step 2', () => {
    const { unmount } = renderAt()
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
    unmount()
    renderAt({ step: 2, furthestStep: 2 })
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument()
  })

  it('shows the save-blocked note when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(<App />)
    expect(
      screen.getByText("Your browser isn't saving progress. You can keep going, but closing this tab will lose it."),
    ).toBeInTheDocument()
  })

  it('does not show the save-blocked note when storage works', () => {
    renderAt()
    expect(screen.queryByText(/isn't saving progress/)).toBeNull()
  })

  it('seeds history so back walks down the steps', () => {
    const before = window.history.length
    renderAt(atStep5)
    expect(window.location.hash).toBe('#step-5')
    expect(window.history.state).toEqual({ step: 5 })
    expect(window.history.length - before).toBeGreaterThanOrEqual(4)
  })

  it('goes to the step in the hash on popstate', async () => {
    renderAt(atStep5)
    act(() => {
      window.history.replaceState({ step: 3 }, '', '#step-3')
      window.dispatchEvent(new PopStateEvent('popstate', { state: { step: 3 } }))
    })
    expect(await screen.findByText('Step 3 of 11')).toBeInTheDocument()
  })

  it('treats a bad hash on popstate as step 1', async () => {
    renderAt(atStep5)
    act(() => {
      window.history.replaceState(null, '', '#nonsense')
      window.dispatchEvent(new PopStateEvent('popstate', { state: null }))
    })
    expect(await screen.findByText('Step 1 of 11')).toBeInTheDocument()
  })

  it('does not grow history on reload when the current entry is already this step', () => {
    window.history.replaceState({ step: 5 }, '', '#step-5')
    const before = window.history.length
    renderAt(atStep5)
    expect(window.history.length).toBe(before)
    expect(window.location.hash).toBe('#step-5')
    expect(screen.getByText('Step 5 of 11')).toBeInTheDocument()
  })

  it('clamps a popstate beyond the furthest step and corrects the URL', () => {
    renderAt({ ...atStep5, step: 3 })
    expect(window.location.hash).toBe('#step-3')
    act(() => {
      window.history.replaceState(null, '', '#step-9')
      window.dispatchEvent(new PopStateEvent('popstate', { state: null }))
    })
    expect(screen.getByText('Step 5 of 11')).toBeInTheDocument()
    expect(window.location.hash).toBe('#step-5')
    expect(window.history.state).toEqual({ step: 5 })
  })

  it('pushes a history entry on each forward move', async () => {
    const user = userEvent.setup()
    renderAt()
    const before = window.history.length
    await user.click(screen.getByRole('button', { name: 'Hatch my helper' }))
    expect(window.location.hash).toBe('#step-2')
    expect(window.history.length).toBe(before + 1)
  })

  it('has a visually hidden live region describing the creature from step 3 on', () => {
    renderAt(atStep5)
    const live = document.querySelector('[aria-live="polite"]')
    expect(live).not.toBeNull()
    expect(live?.textContent).toMatch(/blob/)
  })

  it('shows the creature preview from step 4 on', () => {
    renderAt(atStep5)
    expect(document.querySelector('svg.creature')).toHaveAttribute('data-stage', 'sprout')
  })

  it('does not show the stage-up pop on load', () => {
    renderAt(atStep5)
    expect(screen.getByRole('status')).toHaveTextContent('')
  })
})

describe('step 1', () => {
  beforeEach(() => {
    localStorage.clear()
    trackMock.mockClear()
  })

  it('shows the headline; Start tracks started and moves on', async () => {
    const user = userEvent.setup()
    renderAt()
    expect(screen.getByRole('heading', { name: 'Hatch your own AI helper in 10 minutes.' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hatch my helper' }))
    expect(trackMock).toHaveBeenCalledWith({ name: 'started' })
    expect(screen.getByText('Step 2 of 11')).toBeInTheDocument()
  })
})

describe('step 2', () => {
  beforeEach(() => {
    localStorage.clear()
    trackMock.mockClear()
  })

  it('ChatGPT is the one main choice; Claude and Gemini are tucked away as coming soon', () => {
    renderAt({ step: 2, furthestStep: 2 })
    expect(screen.getByRole('button', { name: 'Continue with ChatGPT' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Claude|Gemini/ })).toBeNull()
    expect(screen.getByText('Other apps are coming').closest('details')).toHaveTextContent('Claude and Gemini are coming soon.')
  })

  it('has a sign-up guide for people without ChatGPT', () => {
    renderAt({ step: 2, furthestStep: 2 })
    const summary = screen.getByText('No ChatGPT account yet?')
    expect(summary.tagName).toBe('SUMMARY')
    expect(summary.closest('details')?.querySelectorAll('li')).toHaveLength(3)
  })

  it('tapping ChatGPT sets the app and moves on', async () => {
    const user = userEvent.setup()
    renderAt({ step: 2, furthestStep: 2 })
    await user.click(screen.getByRole('button', { name: 'Continue with ChatGPT' }))
    expect(saved().app).toBe('chatgpt')
    expect(screen.getByText('Step 3 of 11')).toBeInTheDocument()
  })
})

describe('step 3', () => {
  beforeEach(() => {
    localStorage.clear()
    trackMock.mockClear()
  })

  it('shows two eggs and no separate preview before picking', () => {
    renderAt(atStep3)
    expect(screen.getByRole('button', { name: /blob egg/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /robot egg/i })).toBeInTheDocument()
    expect(document.querySelector('.creature-preview')).toBeNull()
  })

})

// Fake timers make the 0.8 s hatch deterministic. Taps use fireEvent (synchronous):
// user-event's async wrapper waits on setTimeout(0), which hangs under plain fake
// timers, and shouldAdvanceTime would let real time move the clock past HATCH_MS - 1.
describe('step 3 hatch timing', () => {
  beforeEach(() => {
    localStorage.clear()
    trackMock.mockClear()
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('tapping an egg sets the body, tracks hatched, and moves on exactly after the hatch', () => {
    renderAt(atStep3)
    fireEvent.click(screen.getByRole('button', { name: /robot egg/i }))
    expect(saved().body).toBe('robot')
    expect(trackMock).toHaveBeenCalledWith({ name: 'hatched', body: 'robot' })
    expect(document.querySelector('.egg-btn.is-hatching')).not.toBeNull()

    act(() => vi.advanceTimersByTime(HATCH_MS - 1))
    expect(screen.getByText('Step 3 of 11')).toBeInTheDocument()
    expect(saved().stage).toBe('egg')

    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByText('Step 4 of 11')).toBeInTheDocument()
    expect(saved().stage).toBe('hatchling')
    expect(screen.getByRole('status')).toHaveTextContent('It hatched!')
  })

  it('a double tap before re-render is ignored by the busy guard', () => {
    renderAt(atStep3)
    const robot = screen.getByRole('button', { name: /robot egg/i })
    const blob = screen.getByRole('button', { name: /blob egg/i })
    const timersBefore = vi.getTimerCount()
    // Both taps land in one batch, before the buttons re-render as disabled,
    // so only the busy ref can stop the second one.
    act(() => {
      fireEvent.click(robot)
      fireEvent.click(blob)
    })
    expect(trackMock.mock.calls.filter(([e]) => e.name === 'hatched')).toEqual([[{ name: 'hatched', body: 'robot' }]])
    expect(saved().body).toBe('robot')
    expect(vi.getTimerCount()).toBe(timersBefore + 1) // one pending complete, not two

    act(() => vi.advanceTimersByTime(HATCH_MS))
    expect(screen.getByText('Step 4 of 11')).toBeInTheDocument()
    expect(saved().furthestStep).toBe(4)
  })

  it('a second tap after re-render does nothing (buttons are disabled)', () => {
    renderAt(atStep3)
    const robot = screen.getByRole('button', { name: /robot egg/i })
    fireEvent.click(robot)
    expect(robot).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: /blob egg/i }))
    expect(trackMock.mock.calls.filter(([e]) => e.name === 'hatched')).toHaveLength(1)
    expect(saved().body).toBe('robot')
  })
})

describe('step 3 with reduced motion', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => {
    delete (window as { matchMedia?: unknown }).matchMedia
  })

  it('skips the hatch animation and moves on at once', async () => {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {},
    })) as unknown as typeof window.matchMedia
    const user = userEvent.setup()
    renderAt(atStep3)
    await user.click(screen.getByRole('button', { name: /blob egg/i }))
    expect(screen.getByText('Step 4 of 11')).toBeInTheDocument()
    expect(saved().body).toBe('blob')
  })
})

describe('step 4', () => {
  beforeEach(() => {
    localStorage.clear()
    trackMock.mockClear()
  })

  it('shows six job cards', () => {
    renderAt(atStep4)
    for (const t of ['Message drafter', 'Meal planner', 'Study buddy', 'Week planner', 'Tough-conversation rehearser', 'Workout planner']) {
      expect(screen.getByRole('button', { name: new RegExp(t) })).toBeInTheDocument()
    }
  })

  it('picking a job card dispatches setJob and tracks job-picked', async () => {
    const user = userEvent.setup()
    renderAt(atStep4)
    await user.click(screen.getByRole('button', { name: /Study buddy/ }))
    expect(saved().job).toBe('study-buddy')
    expect(trackMock).toHaveBeenCalledWith({ name: 'job-picked', job: 'study-buddy' })
    expect(screen.getByText('Step 5 of 11')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('It found its job: Study buddy!')
  })

  it('shows the selected job when you come back', () => {
    renderAt({ ...atStep5, step: 4 })
    expect(screen.getByRole('button', { name: /Study buddy/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Meal planner/ })).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('step 5', () => {
  beforeEach(() => {
    localStorage.clear()
    trackMock.mockClear()
  })

  it('Next is disabled for spaces only and enabled for an emoji', async () => {
    const user = userEvent.setup()
    renderAt(atStep5)
    const input = screen.getByLabelText(/name/i)
    expect(input).toHaveAttribute('maxLength', '20')
    const next = screen.getByRole('button', { name: 'Next' })
    expect(next).toBeDisabled()
    await user.type(input, '   ')
    expect(next).toBeDisabled()
    await user.clear(input)
    await user.type(input, '🐙')
    expect(next).toBeEnabled()
  })

  it('typing a name shows the name tag on the creature, without changing the stage', async () => {
    const user = userEvent.setup()
    renderAt(atStep5)
    const preview = () => document.querySelector('.creature-preview svg.creature')
    expect(preview()).toHaveAttribute('data-stage', 'sprout')
    expect(preview()?.querySelector('[data-layer="nameTag"]')).toBeNull()
    await user.type(screen.getByLabelText(/name/i), 'Juno')
    expect(preview()?.querySelector('[data-layer="nameTag"]')).toHaveTextContent('Juno')
    expect(preview()).toHaveAttribute('data-stage', 'sprout')
    expect(saved().stage).toBe('sprout')
  })

  it('stores the raw text and keeps braces and emoji', async () => {
    const user = userEvent.setup()
    renderAt(atStep5)
    const input = screen.getByLabelText(/name/i)
    await user.type(input, 'Ju{{no 🐙')
    expect(saved().name).toBe('Ju{no 🐙')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Step 6 of 11')).toBeInTheDocument()
  })
})

describe('stageUpLine', () => {
  const s = makeSetup({ name: 'Juno', job: 'study-buddy' })
  it('has a line for every stage after egg', () => {
    expect(stageUpLine('hatchling', s)).toBe('It hatched!')
    expect(stageUpLine('sprout', s)).toBe('It found its job: Study buddy!')
    expect(stageUpLine('kid', s)).toBe('Juno has a personality now!')
    expect(stageUpLine('grown', s)).toBe('Juno learned what you are studying!')
    expect(stageUpLine('ready', s)).toBe('Juno is ready to go home!')
  })
  it('cleans the name', () => {
    expect(stageUpLine('kid', makeSetup({ name: '  {Jo}  ' }))).toBe('(Jo) has a personality now!')
  })
})
