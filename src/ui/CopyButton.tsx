import { useEffect, useRef, useState } from 'react'
import { copyText } from './copy'

export const COPIED_MS = 2000

interface Props {
  text: string
  label: string
  /** Called on every click, copied or not: either way the user now has the text. */
  onCopied?: () => void
  className?: string
}

export function CopyButton({ text, label, onCopied, className = 'btn btn-primary' }: Props) {
  // `tick` restarts the "Copied!" timer on each successful copy.
  const [state, setState] = useState<{ kind: 'idle' | 'copied' | 'failed'; tick: number }>({ kind: 'idle', tick: 0 })
  const boxRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (state.kind !== 'copied') return
    const t = setTimeout(() => setState((s) => (s.kind === 'copied' ? { ...s, kind: 'idle' } : s)), COPIED_MS)
    return () => clearTimeout(t)
  }, [state])

  useEffect(() => {
    if (state.kind !== 'failed') return
    const box = boxRef.current
    if (!box) return
    box.focus()
    box.select()
    box.setSelectionRange(0, box.value.length)
  }, [state])

  const onClick = async () => {
    onCopied?.()
    const ok = await copyText(text)
    setState((s) => ({ kind: ok ? 'copied' : 'failed', tick: s.tick + 1 }))
  }

  return (
    <div className="copy">
      <div className="copy-row">
        <button type="button" className={className} onClick={() => void onClick()}>{label}</button>
        <span className="copy-status" role="status">{state.kind === 'copied' ? 'Copied!' : ''}</span>
      </div>
      {state.kind === 'failed' && (
        <div className="copy-fallback">
          <textarea
            ref={boxRef}
            className="text-input text-area copy-box"
            aria-label="Text to copy"
            readOnly
            rows={6}
            value={text}
            onFocus={(e) => e.currentTarget.select()}
          />
          <p className="copy-hint">Tap and hold to copy</p>
        </div>
      )}
    </div>
  )
}
