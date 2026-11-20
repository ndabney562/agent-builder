import { useEffect, useId, useRef } from 'react'

interface Props {
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmErase({ onCancel, onConfirm }: Props) {
  const titleId = useId()
  const textId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (typeof d.showModal === 'function') {
      if (!d.open) d.showModal()
    } else {
      d.setAttribute('open', '')
    }
    cancelRef.current?.focus()
  }, [])
  const cancel = () => {
    const d = dialogRef.current
    if (d?.open && typeof d.close === 'function') d.close()
    else onCancel()
  }
  return (
    <dialog ref={dialogRef} className="confirm-dialog" role="alertdialog" aria-labelledby={titleId} aria-describedby={textId} onClose={onCancel}>
      <h2 id={titleId} className="confirm-title">Erase everything?</h2>
      <p id={textId}>
        This removes your creature and all your answers from this browser. It can't be undone. Anything you
        already pasted into ChatGPT stays there.
      </p>
      <div className="confirm-actions">
        <button ref={cancelRef} type="button" className="btn btn-secondary" autoFocus onClick={cancel}>Cancel</button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>Erase everything</button>
      </div>
    </dialog>
  )
}
