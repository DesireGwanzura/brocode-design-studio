import { useEffect, useMemo, useRef, useState } from 'react'
import { cx, get, type Command } from '@kasi/ui'
import { navigate } from './router.tsx'

type Result = { type: string; id: string; title: string; sub: string | null; link: string }
const TYPE_ICON: Record<string, string> = { task: '✅', project: '📋', contact: '🤝', doc: '📝', invoice: '🧾', person: '👤' }

/**
 * ⌘K palette that blends static commands with live workspace search. Reuses the UI kit's palette styles;
 * the kit's CommandPalette only filters a static list, so ONE needs its own for server results.
 */
export function Spotlight({ commands }: { commands: Command[] }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [searching, setSearching] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const show = () => { setOpen(true); setQ(''); setI(0); setResults([]) }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => { if (!o) { setQ(''); setI(0); setResults([]) } return !o }) }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('one:spotlight', show)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('one:spotlight', show) }
  }, [])

  useEffect(() => {
    if (!open || q.trim().length < 2) { setResults([]); setSearching(false); return }
    setSearching(true)
    const t = setTimeout(() => {
      get<{ results: Result[] }>(`/api/one/search?q=${encodeURIComponent(q.trim())}`)
        .then((r) => setResults(r.results)).catch(() => setResults([])).finally(() => setSearching(false))
    }, 160)
    return () => clearTimeout(t)
  }, [q, open])

  const items = useMemo(() => {
    const needle = q.toLowerCase().trim()
    const cmds = commands.filter((c) => !needle || `${c.label} ${c.keywords ?? ''}`.toLowerCase().includes(needle)).slice(0, needle ? 6 : 10)
    return [
      ...results.map((r) => ({ id: `${r.type}:${r.id}`, group: 'Results', icon: TYPE_ICON[r.type] ?? '•', label: r.title, hint: r.sub ?? r.type, run: () => navigate(r.link) })),
      ...cmds.map((c) => ({ id: c.id, group: 'Commands', icon: c.icon ?? '›', label: c.label, hint: c.hint, run: c.run })),
    ]
  }, [commands, results, q])

  useEffect(() => { listRef.current?.querySelector('.is-active')?.scrollIntoView?.({ block: 'nearest' }) }, [i])
  if (!open) return null
  const go = (idx: number) => { items[idx]?.run(); setOpen(false) }
  return (
    <div className="k-palette-backdrop" onClick={() => setOpen(false)}>
      <div className="k-palette one-spotlight" role="dialog" aria-modal="true" aria-label="Search and commands" onClick={(e) => e.stopPropagation()}>
        <div className="one-spotlight-input">
          <span aria-hidden>🔎</span>
          <input autoFocus placeholder="Search everything or type a command…" value={q} aria-label="Search everything"
            role="combobox" aria-expanded aria-controls="one-spotlight-list" aria-activedescendant={items[i] ? `sl-${i}` : undefined}
            onChange={(e) => { setQ(e.target.value); setI(0) }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
              if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)) }
              if (e.key === 'Enter') { e.preventDefault(); go(i) }
            }} />
          {searching && <span className="k-spinner" aria-label="Searching" />}
        </div>
        <ul id="one-spotlight-list" role="listbox" ref={listRef}>
          {items.map((c, idx) => (
            <li key={c.id} role="presentation">
              {(idx === 0 || items[idx - 1].group !== c.group) && <div className="one-spotlight-group">{c.group}</div>}
              <button id={`sl-${idx}`} role="option" aria-selected={idx === i} className={cx(idx === i && 'is-active')} onMouseEnter={() => setI(idx)} onClick={() => go(idx)}>
                <span className="k-palette-icon" aria-hidden>{c.icon}</span><span className="k-ellipsis">{c.label}</span>{c.hint && <em>{c.hint}</em>}
              </button>
            </li>
          ))}
          {!items.length && !searching && <li className="one-spotlight-empty">No matches for “{q}”. Try a client, task or teammate name.</li>}
        </ul>
        <footer><kbd>↑</kbd><kbd>↓</kbd> navigate <kbd>↵</kbd> open <kbd>esc</kbd> close</footer>
      </div>
    </div>
  )
}
