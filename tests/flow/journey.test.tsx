import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import { ProgressBar } from '../../src/flow/ProgressBar'
import { howFar } from '../../src/flow/WelcomeBack'
import { STORAGE_KEY } from '../../src/state/persist'
import { makeSetup } from '../helpers/makeSetup'

vi.mock('../../src/analytics/track', () => ({ track: vi.fn(), initAnalytics: vi.fn() }))

afterEach(() => cleanup())

describe('growth path', () => {
  it('lights a dot per stage reached and marks the current one', () => {
    const { container } = render(<ProgressBar step={5} stage="sprout" />)
    const dots = [...container.querySelectorAll('.growth-dot')]
    expect(dots).toHaveLength(6)
    expect(dots.map((d) => d.classList.contains('is-reached'))).toEqual([true, true, true, false, false, false])
    expect(dots[2]).toHaveClass('is-current')
    expect((container.querySelector('.growth-fill') as HTMLElement).style.width).toBe('40%')
  })
  it('fills to the stage reached, with evenly spaced dots and a stage label', () => {
    const { container } = render(<ProgressBar step={9} stage="kid" />)
    expect((container.querySelector('.growth-fill') as HTMLElement).style.width).toBe('60%')
    const lefts = [...container.querySelectorAll<HTMLElement>('.growth-dot')].map((d) => d.style.left)
    expect(lefts).toEqual(['0%', '20%', '40%', '60%', '80%', '100%'])
    expect(screen.getByText('Growing a personality')).toBeInTheDocument()
  })
  it('shows no step counter on screen, but screen readers still hear it', () => {
    render(<ProgressBar step={5} stage="sprout" />)
    expect(screen.getByText('Step 5 of 9')).toHaveClass('visually-hidden')
  })
})

describe('welcome back wording', () => {
  it('says how far in growth words', () => {
    expect(howFar(2)).toBe('is still in its egg, waiting for you')
    expect(howFar(4)).toBe('has just hatched and is waiting for you')
    expect(howFar(6)).toBe('is growing up and waiting for you')
    expect(howFar(8)).toBe('is almost ready to go home')
    expect(howFar(9)).toBe('is ready to help')
    expect(howFar(9, true)).toBe('is home and ready to help')
  })
})

describe('glide direction', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState(null, '', '/')
  })

  it('glides back on a back move, forward on Next, and keeps it while typing', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(makeSetup({ step: 5, furthestStep: 5, stage: 'sprout', name: '' })))
    render(<App />)
    const main = () => document.querySelector('main.step')!
    expect(main()).toHaveAttribute('data-dir', 'forward')
    act(() => {
      window.history.replaceState({ step: 4 }, '', '#step-4')
      window.dispatchEvent(new PopStateEvent('popstate', { state: { step: 4 } }))
    })
    expect(await screen.findByText('Step 4 of 9')).toBeInTheDocument()
    expect(main()).toHaveAttribute('data-dir', 'back')
    await userEvent.type(screen.getByRole('textbox'), 'Pip')
    await userEvent.click(screen.getByRole('button', { name: 'Give it a personality' }))
    expect(await screen.findByText('Step 5 of 9')).toBeInTheDocument()
    expect(main()).toHaveAttribute('data-dir', 'forward')
    await userEvent.type(screen.getByRole('textbox'), 'no jokes')
    expect(main()).toHaveAttribute('data-dir', 'forward')
  })
})
