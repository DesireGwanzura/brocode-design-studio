/** Shimmering placeholders while data loads. */
export function Skeleton({ rows = 0, cards = 0, board }: { rows?: number; cards?: number; board?: boolean }) {
  return (
    <div className="one-skel-wrap" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div key={`r${i}`} className="one-skel one-skel-row" style={{ width: `${90 - i * 15}%` }} />)}
      {!!cards && <div className="one-proj-grid">{Array.from({ length: cards }, (_, i) => <div key={i} className="one-skel one-skel-card" />)}</div>}
      {board && <div className="one-board">{Array.from({ length: 4 }, (_, i) => <div key={i} className="one-skel one-skel-col" />)}</div>}
    </div>
  )
}
