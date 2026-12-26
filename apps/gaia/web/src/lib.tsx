import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Badge, cx, useSession, useToast } from '@kasi/ui'
import type { LiveMsg, Severity } from './types.ts'

/** Subscribes to this workspace's live engine feed. */
export function useLive(fn: (m: LiveMsg) => void) {
  const { rt, me } = useSession()
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    if (!me) return
    return rt.subscribe(`gaia:${me.accountId}`, (d) => ref.current(d as LiveMsg))
  }, [rt, me?.accountId])
}

/** Re-runs `fn` whenever live engine traffic arrives (throttled). */
export function useLiveReload(reload: () => void, kinds: LiveMsg['kind'][] = ['incident'], ms = 1500) {
  const last = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useLive((m) => {
    if (!kinds.includes(m.kind)) return
    const wait = Math.max(0, ms - (Date.now() - last.current))
    if (timer.current) return
    timer.current = setTimeout(() => { timer.current = null; last.current = Date.now(); reload() }, wait)
  })
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
}

export function useInterval(fn: () => void, ms: number) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    const t = setInterval(() => ref.current(), ms)
    return () => clearInterval(t)
  }, [ms])
}

/** Smoothly tweens a number when it changes. */
export function AnimatedNumber({ value, format = (n) => Math.round(n).toLocaleString('en-ZA') }: { value: number; format?: (n: number) => string }) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const start = performance.now()
    const a = from.current
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 600)
      const v = a + (value - a) * (1 - (1 - k) ** 3)
      setShown(v)
      if (k < 1) raf = requestAnimationFrame(step)
      else from.current = value
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); from.current = value }
  }, [value])
  return <>{format(shown)}</>
}

export const SEV_TONE: Record<Severity, 'neutral' | 'warn' | 'err'> = { info: 'neutral', warn: 'warn', critical: 'err' }
export const SeverityBadge = ({ s }: { s: Severity }) => <Badge tone={SEV_TONE[s]}>{s === 'critical' ? '● critical' : s}</Badge>
export const StatusBadge = ({ s }: { s: string }) => (
  <Badge tone={s === 'open' ? 'err' : s === 'acknowledged' ? 'warn' : s === 'resolved' || s === 'delivered' ? 'ok' : s === 'dead' ? 'err' : 'neutral'}>{s}</Badge>
)

export function duration(sec: number | null | undefined) {
  if (sec === null || sec === undefined || !Number.isFinite(sec)) return '—'
  if (sec < 60) return `${Math.round(sec)}s`
  if (sec < 3600) return `${Math.round(sec / 60)}m`
  if (sec < 86400) return `${(sec / 3600).toFixed(1)}h`
  return `${(sec / 86400).toFixed(1)}d`
}
export const compact = (n: number) => Intl.NumberFormat('en-ZA', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

export function copy(text: string) {
  return navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false)
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const toast = useToast()
  const [done, setDone] = useState(false)
  return (
    <button type="button" className="k-btn k-btn-sm k-btn-ghost g-copy" aria-label={`${label} to clipboard`} onClick={async () => {
      const ok = await copy(text)
      setDone(true)
      setTimeout(() => setDone(false), 1400)
      if (!ok) toast('Copy failed — select the text manually', 'err')
    }}>{done ? '✓ Copied' : label}</button>
  )
}

export function Code({ children, lang, title }: { children: string; lang?: string; title?: string }) {
  return (
    <figure className="g-code">
      <figcaption><span>{title ?? lang ?? 'code'}</span><CopyButton text={children} /></figcaption>
      <pre><code>{children}</code></pre>
    </figure>
  )
}

/** A secret/value with copy button; masked until revealed when `secret`. */
export function Secret({ label, value, secret }: { label: string; value: string; secret?: boolean }) {
  const [show, setShow] = useState(!secret)
  return (
    <div className="g-secret">
      <span className="g-secret-label">{label}</span>
      <code>{show ? value : `${value.slice(0, 10)}${'•'.repeat(18)}`}</code>
      {secret && <button type="button" className="k-btn k-btn-sm k-btn-ghost" onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Reveal'}</button>}
      <CopyButton text={value} />
    </div>
  )
}

export function Skeleton({ rows = 3, height = 18 }: { rows?: number; height?: number }) {
  return <div className="g-skel" aria-busy="true" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <span key={i} style={{ height, width: `${92 - i * 11}%` }} />)}</div>
}

export function Panel({ title, actions, children, className }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('k-card g-panel', className)}>
      {(title || actions) && <header className="g-panel-head"><h3>{title}</h3>{actions && <div className="k-row">{actions}</div>}</header>}
      {children}
    </section>
  )
}

/** Area chart for per-minute series; highlights firing points when given. */
export function AreaChart({ data, height = 120, firing, label }: { data: (number | null)[]; height?: number; firing?: boolean[]; label?: string }) {
  const w = 600
  const vals = data.map((v) => v ?? 0)
  const max = Math.max(...vals, 1)
  const step = data.length > 1 ? w / (data.length - 1) : w
  const pts = vals.map((v, i) => `${(i * step).toFixed(1)},${(height - 4 - (v / max) * (height - 12)).toFixed(1)}`)
  return (
    <svg className="g-area" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" role="img" aria-label={label ?? 'chart'} style={{ height }}>
      <defs>
        <linearGradient id="g-area-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--k-accent)" stopOpacity=".45" />
          <stop offset="100%" stopColor="var(--k-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {firing?.map((f, i) => f && <rect key={i} x={i * step - step / 2} y={0} width={Math.max(step, 2)} height={height} fill="var(--k-err)" opacity=".16" />)}
      {pts.length > 1 && <path d={`M0,${height} L${pts.join(' L')} L${w},${height} Z`} fill="url(#g-area-fill)" />}
      {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke="var(--k-accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
    </svg>
  )
}

export const Logo = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="g-logo">
    <defs>
      <radialGradient id="gGaiaLogo" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#10B981" stopOpacity="0.12" />
      </radialGradient>
    </defs>
    <circle cx="16" cy="16" r="10.5" fill="url(#gGaiaLogo)" stroke="#34D399" strokeWidth="1.8" />
    <ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" strokeWidth="1.4" strokeOpacity="0.85" />
    <circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.2" />
  </svg>
)
