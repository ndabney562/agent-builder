import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/App'
import type { Setup } from '../../src/core/types'
import { SEEN_KEY } from '../../src/flow/WelcomeBack'
import { STORAGE_KEY } from '../../src/state/persist'
import { makeSetup } from '../helpers/makeSetup'

vi.mock('../../src/analytics/track', () => ({ track: vi.fn(), initAnalytics: vi.fn() }))

afterEach(() => cleanup())

function visitWith(setup: Setup | null) {
  if (setup) localStorage.setItem(STORAGE_KEY, JSON.stringify(setup))
  return render(<App />)
}

describe('welcome back', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.removeItem(SEEN_KEY)
    window.history.replaceState(null, '', '/')
  })

  it('a first visit goes straight to the landing step', () => {
    visitWith(null)
    expect(screen.queryByRole('heading', { name: /welcome back/i })).toBeNull()
    expect(screen.getByRole('button', { name: 'Hatch my helper' })).toBeInTheDocument()
  })

  it('saved progress asks to continue or start over, naming the creature and how far it got', () => {
    visitWith(makeSetup({ step: 6, furthestStep: 6 }))
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    expect(screen.getByText(/Juno is growing up and waiting for you/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start over' })).toBeInTheDocument()
  })

  it('shows the saved creature and says it is home once It worked was tapped', () => {
    visitWith(makeSetup({ step: 9, furthestStep: 9, stage: 'ready', worked: true }))
    expect(document.querySelector('svg.creature')).toHaveAttribute('data-stage', 'ready')
    expect(screen.getByText(/Juno is home and ready to help/)).toBeInTheDocument()
  })

  it('before a name is picked, it says "your creature"', () => {
    visitWith(makeSetup({ name: '', step: 4, furthestStep: 4 }))
    expect(screen.getByText(/Your creature has just hatched and is waiting for you/)).toBeInTheDocument()
  })

  it('Continue opens the saved step', async () => {
    visitWith(makeSetup({ step: 4, furthestStep: 4, stage: 'hatchling' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.queryByRole('heading', { name: /welcome back/i })).toBeNull()
    expect(screen.getByRole('textbox')).toHaveValue('Juno')
  })

  it('Start over asks first; Cancel keeps everything', async () => {
    visitWith(makeSetup())
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
  })

  it('confirming Start over erases the save and opens the landing step', async () => {
    visitWith(makeSetup())
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    await userEvent.click(screen.getByRole('button', { name: 'Erase everything' }))
    expect(screen.getByRole('button', { name: 'Hatch my helper' })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('a reload in the same tab does not ask again', async () => {
    const first = visitWith(makeSetup({ step: 4, furthestStep: 4, stage: 'hatchling' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    first.unmount()
    render(<App />)
    expect(screen.queryByRole('heading', { name: /welcome back/i })).toBeNull()
    expect(screen.getByRole('textbox')).toHaveValue('Juno')
  })

  it('still works when session storage is blocked', async () => {
    const realGet = Storage.prototype.getItem
    const get = vi.spyOn(Storage.prototype, 'getItem')
    get.mockImplementation(function (this: Storage, key: string) {
      if (this === sessionStorage) throw new Error('blocked')
      return realGet.call(this, key)
    })
    try {
      visitWith(makeSetup({ step: 4, furthestStep: 4, stage: 'hatchling' }))
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
      expect(screen.getByRole('textbox')).toHaveValue('Juno')
    } finally {
      get.mockRestore()
    }
  })
})
