/** Always-present live region; `line` is set for 1.5 s after a stage-up. */
export function StageUp({ line }: { line: string | null }) {
  return (
    <div role="status" className="stage-up">
      {line && <span key={line} className="stage-up-pop">{line}</span>}
    </div>
  )
}
