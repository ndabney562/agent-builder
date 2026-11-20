import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ConfirmErase } from '../../src/ui/ConfirmErase'
import { PictureDialog } from '../../src/ui/PictureDialog'

let showModalSpy: ReturnType<typeof vi.fn>
let closeSpy: ReturnType<typeof vi.fn>

beforeEach(() => {
  showModalSpy = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  })
  closeSpy = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { value: showModalSpy, configurable: true })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { value: closeSpy, configurable: true })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function withPageBehind(dialog: React.ReactNode) {
  return render(
    <>
      <button type="button">Behind</button>
      {dialog}
    </>,
  )
}

describe('ConfirmErase uses native modal alertdialog', () => {
  it('opens with showModal, focuses Cancel, and omits aria-modal', () => {
    const onCancel = vi.fn()
    withPageBehind(<ConfirmErase onCancel={onCancel} onConfirm={vi.fn()} />)
    const dialog = screen.getByRole('alertdialog')
    expect(dialog.nodeName).toBe('DIALOG')
    expect(dialog).not.toHaveAttribute('aria-modal')
    expect(dialog).not.toHaveAttribute('closedby')
    expect(showModalSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(closeSpy).toHaveBeenCalledTimes(1)
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})

describe('PictureDialog uses native light-dismiss modal dialog', () => {
  it('opens with showModal, omits role and aria-modal, and light-dismisses outside bounds', () => {
    const onClose = vi.fn()
    withPageBehind(<PictureDialog src="blob:x" alt="Juno" onClose={onClose} />)
    const dialog = screen.getByRole('dialog') as HTMLDialogElement
    expect(dialog.nodeName).toBe('DIALOG')
    expect(dialog).toHaveAttribute('closedby', 'any')
    expect(dialog).not.toHaveAttribute('role')
    expect(dialog).not.toHaveAttribute('aria-modal')
    expect(showModalSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()

    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({
      left: 100, right: 300, top: 100, bottom: 300, width: 200, height: 200, x: 100, y: 100, toJSON: () => ({}),
    } as DOMRect)

    // Drag from inside dialog to backdrop should not dismiss
    fireEvent(dialog, new MouseEvent('pointerdown', { bubbles: true, clientX: 150, clientY: 150 }))
    fireEvent(dialog, new MouseEvent('pointerup', { bubbles: true, clientX: 10, clientY: 10 }))
    expect(onClose).not.toHaveBeenCalled()

    // Click outside bounds on backdrop should dismiss via Safari fallback
    fireEvent(dialog, new MouseEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 10 }))
    fireEvent(dialog, new MouseEvent('pointerup', { bubbles: true, clientX: 10, clientY: 10 }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
