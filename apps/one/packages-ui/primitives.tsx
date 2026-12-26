import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

type Toast = { id: number; text: string; tone: 'info' | 'ok' | 'err' }
const ToastCtx = createContext<(text: string, tone?: Toast['tone']) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x.slice(-3), { id, text, tone }])
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 4200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="k-toasts" role="status" aria-live="polite">
        {items.map((t) => <div key={t.id} className={cx('k-toast', `k-toast-${t.tone}`)}>{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  )
}

export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className={cx('k-modal', wide && 'k-modal-wide')} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}>
      {open && (
        <div className="k-modal-inner">
          <header className="k-modal-head">
            <h2>{title}</h2>
            <button className="k-icon-btn" onClick={onClose} aria-label="Close">✕</button>
          </header>
          <div className="k-modal-body">{children}</div>
          {footer && <footer className="k-modal-foot">{footer}</footer>}
        </div>
      )}
    </dialog>
  )
}

export function Tabs<T extends string>({ value, onChange, items, className }: { value: T; onChange: (v: T) => void; items: { id: T; label: ReactNode; badge?: number }[]; className?: string }) {
  return (
    <div className={cx('k-tabs', className)} role="tablist">
      {items.map((it) => (
        <button key={it.id} role="tab" aria-selected={value === it.id} className={cx('k-tab', value === it.id && 'is-active')} onClick={() => onChange(it.id)}>
          {it.label}
          {!!it.badge && <span className="k-badge-dot">{it.badge}</span>}
        </button>
      ))}
    </div>
  )
}

const palette = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6', '#ef4444', '#14b8a6']
export function Avatar({ name, src, size = 36, online }: { name: string; src?: string | null; size?: number; online?: boolean }) {
  const initials = name.trim().split(/\s+/).map((w) => [...w][0] ?? '').slice(0, 2).join('').toUpperCase()
  const bg = palette[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length]
  return (
    <span className="k-avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: src ? undefined : bg }}>
      {src ? <img src={src} alt="" /> : initials}
      {online !== undefined && <i className={cx('k-presence', online && 'is-on')} aria-label={online ? 'online' : 'offline'} />}
    </span>
  )
}

export const Badge = ({ tone = 'neutral', children }: { tone?: 'neutral' | 'ok' | 'warn' | 'err' | 'accent'; children: ReactNode }) => <span className={cx('k-badge', `k-badge-${tone}`)}>{children}</span>
export const Spinner = ({ label = 'Loading' }: { label?: string }) => <span className="k-spinner" role="progressbar" aria-label={label} />
export const Empty = ({ icon = '✨', title, children }: { icon?: string; title: string; children?: ReactNode }) => (
  <div className="k-empty"><div className="k-empty-icon">{icon}</div><strong>{title}</strong>{children && <p>{children}</p>}</div>
)
export const Stat = ({ label, value, hint, trend }: { label: string; value: ReactNode; hint?: ReactNode; trend?: number[] }) => (
  <div className="k-stat">
    <span className="k-stat-label">{label}</span>
    <strong className="k-stat-value">{value}</strong>
    {trend && trend.length > 1 && <Sparkline data={trend} />}
    {hint && <span className="k-stat-hint">{hint}</span>}
  </div>
)

export function Sparkline({ data, height = 32, color = 'var(--k-accent)' }: { data: number[]; height?: number; color?: string }) {
  const w = 120
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * w},${height - ((v - min) / (max - min || 1)) * (height - 4) - 2}`)
  return (
    <svg className="k-spark" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" aria-hidden>
      <polyline points={`0,${height} ${pts.join(' ')} ${w},${height}`} fill={color} opacity=".12" />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export function BarChart({ data, height = 140, format = String }: { data: { label: string; value: number }[]; height?: number; format?: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="k-bars" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="k-bar" title={`${d.label}: ${format(d.value)}`}>
          <span style={{ height: `${(d.value / max) * 100}%` }} />
          <em>{d.label}</em>
        </div>
      ))}
    </div>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="k-field">
      <span className="k-field-label">{label}</span>
      {children}
      {hint && <span className="k-field-hint">{hint}</span>}
    </label>
  )
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={cx('k-switch', checked && 'is-on')} onClick={() => onChange(!checked)}>
      <span />
    </button>
  )
}

/** Resolves async UI actions with spinner state and error toasts. */
export function useAction() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const run = useCallback(async <T,>(fn: () => Promise<T>, success?: string): Promise<T | undefined> => {
    setBusy(true)
    try {
      const r = await fn()
      if (success) toast(success, 'ok')
      return r
    } catch (e) {
      toast((e as Error).message, 'err')
      return undefined
    } finally {
      setBusy(false)
    }
  }, [toast])
  return { busy, run }
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let alive = true
    setLoading(true)
    fn().then((d) => alive && (setData(d), setError(null))).catch((e) => alive && setError(e)).finally(() => alive && setLoading(false))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return { data, error, loading, reload: () => setTick((t) => t + 1), setData }
}

export type Command = { id: string; label: string; hint?: string; icon?: string; run: () => void; keywords?: string }
/** ⌘K / Ctrl+K command palette. */
export function CommandPalette({ commands }: { commands: Command[] }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); setQ(''); setI(0) }
    }
    const onOpen = () => { setOpen(true); setQ(''); setI(0) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('k:palette', onOpen)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('k:palette', onOpen) }
  }, [])
  const list = commands.filter((c) => `${c.label} ${c.keywords ?? ''} ${c.hint ?? ''}`.toLowerCase().includes(q.toLowerCase())).slice(0, 12)
  if (!open) return null
  return (
    <div className="k-palette-backdrop" onClick={() => setOpen(false)}>
      <div className="k-palette" role="dialog" aria-label="Command palette" onClick={(e) => e.stopPropagation()}>
        <input autoFocus placeholder="Type a command or search…" value={q} aria-label="Search commands"
          onChange={(e) => { setQ(e.target.value); setI(0) }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
            if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(list.length - 1, x + 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)) }
            if (e.key === 'Enter' && list[i]) { list[i].run(); setOpen(false) }
          }} />
        <ul>
          {list.map((c, idx) => (
            <li key={c.id}>
              <button className={cx(idx === i && 'is-active')} onMouseEnter={() => setI(idx)} onClick={() => { c.run(); setOpen(false) }}>
                <span className="k-palette-icon">{c.icon ?? '›'}</span>{c.label}{c.hint && <em>{c.hint}</em>}
              </button>
            </li>
          ))}
          {!list.length && <li className="k-muted k-pad">No matches</li>}
        </ul>
        <footer><kbd>↑↓</kbd> navigate <kbd>↵</kbd> run <kbd>esc</kbd> close</footer>
      </div>
    </div>
  )
}
