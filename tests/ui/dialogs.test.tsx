import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConfirmErase } from '../../src/ui/ConfirmErase'
import { PictureDialog } from '../../src/ui/PictureDialog'

afterEach(cleanup)

function withPageBehind(dialog: React.ReactNode) {
  return render(
    <>
      <button type="button">Behind</button>
      {dialog}
    </>,
  )
}

describe('ConfirmErase keeps keyboard focus inside', () => {
  it('Tab from the last button wraps to the first', async () => {
    const user = userEvent.setup()
    withPageBehind(<ConfirmErase onCancel={vi.fn()} onConfirm={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Erase everything' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('Shift+Tab from the first button wraps to the last', async () => {
    const user = userEvent.setup()
    withPageBehind(<ConfirmErase onCancel={vi.fn()} onConfirm={vi.fn()} />)
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Erase everything' })).toHaveFocus()
  })
})

describe('PictureDialog keeps keyboard focus inside', () => {
  it('Tab and Shift+Tab stay on Close', async () => {
    const user = userEvent.setup()
    withPageBehind(<PictureDialog src="blob:x" alt="Juno" onClose={vi.fn()} />)
    const close = screen.getByRole('button', { name: 'Close' })
    expect(close).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(close).toHaveFocus()
  })
})
