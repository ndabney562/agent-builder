import { useEffect, useId, useRef } from 'react'
import { keepTabInside } from './focusTrap'

interface Props {
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmErase({ onCancel, onConfirm }: Props) {
  const titleId = useId()
  const textId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
      keepTabInside(e, boxRef.current)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onCancel])
  return (
    <div className="overlay confirm-overlay">
      <div ref={boxRef} className="confirm-box" role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={textId}>
        <h2 id={titleId} className="confirm-title">Erase everything?</h2>
        <p id={textId}>
          This removes your creature and all your answers from this browser. It can't be undone. Anything you
          already pasted into ChatGPT stays there.
        </p>
        <div className="confirm-actions">
          <button ref={cancelRef} type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>Erase everything</button>
        </div>
      </div>
    </div>
  )
}
