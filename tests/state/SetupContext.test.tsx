import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SetupProvider, useSetup } from '../../src/state/SetupContext'
import { STORAGE_KEY } from '../../src/state/persist'

let api: ReturnType<typeof useSetup>
function Probe() {
  api = useSetup()
  return null
}

describe('SetupProvider', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('does not write while pristine, even after reset', () => {
    render(<SetupProvider><Probe /></SetupProvider>)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    act(() => api.dispatch({ type: 'setApp', app: 'chatgpt' }))
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    localStorage.removeItem(STORAGE_KEY)
    act(() => api.dispatch({ type: 'reset' }))
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
  it('loads saved setup on mount', () => {
    const { unmount } = render(<SetupProvider><Probe /></SetupProvider>)
    act(() => api.dispatch({ type: 'setName', name: 'Juno' }))
    unmount()
    render(<SetupProvider><Probe /></SetupProvider>)
    expect(api.setup.name).toBe('Juno')
    expect(api.storageOk).toBe(true)
  })
  it('useSetup outside provider throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow(/SetupProvider/)
  })
})
