import { useEffect, useId, useRef } from 'react'

interface Props {
  src: string
  alt: string
  onClose: () => void
}

/** Full-screen picture for iPhone and iPad, where downloads don't land in Photos. */
export function PictureDialog({ src, alt, onClose }: Props) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (typeof d.showModal === 'function') {
      if (!d.open) d.showModal()
    } else {
      d.setAttribute('open', '')
    }
    closeRef.current?.focus()
  }, [])
  // Safari fallback until HTMLDialogElement.prototype.closedBy is supported.
  useEffect(() => {
    const d = dialogRef.current
    if (!d || 'closedBy' in HTMLDialogElement.prototype) return
    let downOutside = false
    const isOutside = (e: PointerEvent) => {
      const r = d.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const onDown = (e: PointerEvent) => { downOutside = e.target === d && isOutside(e) }
    const onUp = (e: PointerEvent) => {
      const shouldClose = downOutside && e.target === d && isOutside(e)
      downOutside = false
      if (!shouldClose) return
      if (typeof d.close === 'function') d.close()
      else onClose()
    }
    d.addEventListener('pointerdown', onDown)
    d.addEventListener('pointerup', onUp)
    return () => {
      d.removeEventListener('pointerdown', onDown)
      d.removeEventListener('pointerup', onUp)
    }
  }, [onClose])
  const close = () => {
    const d = dialogRef.current
    if (d?.open && typeof d.close === 'function') d.close()
    else onClose()
  }
  return (
    <dialog
      ref={dialogRef}
      className="picture-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
    >
      <p id={titleId} className="picture-hint">Press and hold to save</p>
      <img className="picture-full" src={src} alt={alt} width={512} height={512} />
      <button ref={closeRef} type="button" className="btn btn-secondary" autoFocus onClick={close}>Close</button>
    </dialog>
  )
}
