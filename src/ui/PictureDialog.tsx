import { useEffect, useId, useRef } from 'react'
import { keepTabInside } from './focusTrap'

interface Props {
  src: string
  alt: string
  onClose: () => void
}

/** Full-screen picture for iPhone and iPad, where downloads don't land in Photos. */
export function PictureDialog({ src, alt, onClose }: Props) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      keepTabInside(e, boxRef.current)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div ref={boxRef} className="overlay picture-overlay" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <p id={titleId} className="picture-hint">Press and hold to save</p>
      <img className="picture-full" src={src} alt={alt} width={512} height={512} />
      <button ref={closeRef} type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
    </div>
  )
}
