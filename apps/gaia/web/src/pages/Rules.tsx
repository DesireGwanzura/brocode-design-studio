import { useEffect, useMemo, useState } from 'react'
import { Badge, del, Empty, Field, get, Modal, patch, post, put, Switch, timeAgo, useAction, useAsync, useSession, useToast, cx } from '@kasi/ui'
import { navigate } from '../router.tsx'
import { AreaChart, Panel, SeverityBadge, Skeleton, useLiveReload } from '../lib.tsx'
import type { Condition, Preview, Rule, RuleInput, RuleType, Severity, Template } from '../types.ts'

const TYPES: { id: RuleType; label: string; icon: string; text: string; feature?: string }[] = [
  { id: 'threshold', label: 'Threshold', icon: '📈', text: 'Aggregate over a window crosses a limit' },
  { id: 'rate', label: 'Rate of change', icon: '📊', text: 'This window vs the previous one, in %' },
  { id: 'zscore', label: 'Anomaly (z-score)', icon: '🧪', text: 'Deviation from a rolling baseline', feature: 'zscore' },
  { id: 'stale', label: 'Heartbeat', icon: '💓', text: 'No events for N minutes' },
  { id: 'match', label: 'Match', icon: '🎯', text: 'Fire on specific events instantly' },
]

const DEFAULTS: Record<RuleType, Record<string, unknown>> = {
  threshold: { metric: 'event:order.failed', agg: 'count', op: 'gt', value: 5, windowMin: 5, perSubject: false },
  rate: { metric: 'event:payment.failed', agg: 'count', windowMin: 15, direction: 'up', pct: 100, minBaseline: 3 },
  zscore: { metric: 'event:user.signup', agg: 'count', windowMin: 10, baselineWindows: 36, z: 3, direction: 'up' },
  stale: { metric: 'event:payment.webhook', minutes: 30 },
  match: { eventType: 'driver.sos', conditions: [] },
}

const blank = (type: RuleType = 'threshold'): RuleInput => ({ name: '', type, severity: 'warn', cooldownSec: 300, autoResolve: type !== 'match', enabled: true, config: { ...DEFAULTS[type] } })

export function RulesPage() {
  const { can } = useSession()
  const rules = useAsync(() => get<Rule[]>('/api/rules'), [])
  const templates = useAsync(() => get<Template[]>('/api/rules/templates'), [])
  const [editing, setEditing] = useState<{ id: string | null; input: RuleInput } | null>(null)
  const { busy, run } = useAction()
  useLiveReload(rules.reload, ['incident'], 3000)
  useEffect(() => {
    if (new URLSearchParams(location.search).get('new')) { setEditing({ id: null, input: blank() }); navigate('/rules', { replace: true }) }
  }, [])
  const reloadAll = () => { rules.reload(); templates.reload() }

  return (
    <div className="k-page">
      <div className="k-page-head">
        <div><h1>Rules</h1><p className="k-muted">What GAIA watches for. Threshold, rate, anomaly and heartbeat rules run every 15s; match rules fire on ingest.</p></div>
        <button className="k-btn k-btn-primary" onClick={() => setEditing({ id: null, input: blank() })}>＋ New rule</button>
      </div>

      {rules.loading && !rules.data ? <Skeleton rows={4} height={60} /> : !rules.data?.length ? (
        <Empty icon="🧭" title="No rules yet">Start from a template below or build your own.</Empty>
      ) : (
        <div className="g-rules">
          {rules.data.map((r) => (
            <article key={r.id} className={cx('g-rule', r.firing.length > 0 && 'is-firing', !r.enabled && 'is-off')}>
              <header>
                <span className="g-rule-icon" aria-hidden="true">{TYPES.find((t) => t.id === r.type)?.icon}</span>
                <div><h3>{r.name}</h3><p className="k-muted g-small">{r.description}</p>
                  <span className="k-muted g-small g-rule-stats">{r.fireCount} fire{r.fireCount === 1 ? '' : 's'}{r.lastFiredAt ? ` · last ${timeAgo(r.lastFiredAt)}` : ''} · cooldown {Math.round(r.cooldownSec / 60)}m</span></div>
                <Switch label={`${r.enabled ? 'Disable' : 'Enable'} ${r.name}`} checked={r.enabled} onChange={(on) => run(async () => { await patch(`/api/rules/${r.id}`, { enabled: on }); rules.reload() }, on ? 'Rule enabled' : 'Rule paused')} />
              </header>
              <footer>
                <SeverityBadge s={r.severity} />
                <Badge>{r.type}</Badge>
                {r.firing.length > 0 && <Badge tone="err">● firing{r.firing[0] !== 'all' ? `: ${r.firing.slice(0, 2).join(', ')}` : ''}</Badge>}
                <span className="g-grow" />
                <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => setEditing({ id: r.id, input: { name: r.name, type: r.type, severity: r.severity, cooldownSec: r.cooldownSec, autoResolve: r.autoResolve, enabled: r.enabled, config: r.config } })}>Edit</button>
                <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => confirm(`Delete “${r.name}”? Open incidents stay.`) && run(async () => { await del(`/api/rules/${r.id}`); reloadAll() }, 'Rule deleted')}>Delete</button>
              </footer>
            </article>
          ))}
        </div>
      )}

      <Panel title="Templates" className="g-templates">
        {!templates.data ? <Skeleton rows={2} /> : <div className="g-tpl-grid">
          {templates.data.map((t) => (
            <article key={t.id} className={cx('g-tpl', t.installed && 'is-installed')}>
              <h4>{TYPES.find((x) => x.id === t.rule.type)?.icon} {t.name}</h4>
              <p>{t.description}</p>
              <div className="k-row">
                <SeverityBadge s={t.rule.severity} />
                <span className="g-grow" />
                {t.locked ? <Badge tone="accent">Scale plan</Badge> : t.installed ? <Badge tone="ok">Installed</Badge> : <>
                  <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => setEditing({ id: null, input: { ...t.rule } })}>Customize</button>
                  <button className="k-btn k-btn-sm k-btn-soft" disabled={busy} onClick={() => run(async () => { await post(`/api/rules/templates/${t.id}`); reloadAll() }, `“${t.name}” installed`)}>Install</button>
                </>}
              </div>
            </article>
          ))}
        </div>}
      </Panel>

      {editing && <RuleBuilder key={editing.id ?? 'new'} id={editing.id} initial={editing.input} canZ={can('zscore')} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reloadAll() }} />}
    </div>
  )
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

const num = (v: string) => (v === '' ? 0 : Number(v))

function RuleBuilder({ id, initial, canZ, onClose, onSaved }: { id: string | null; initial: RuleInput; canZ: boolean; onClose: () => void; onSaved: () => void }) {
  const [r, setR] = useState<RuleInput>(initial)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [previewErr, setPreviewErr] = useState<string | null>(null)
  const metrics = useAsync(() => get<{ metric: string; n: number }[]>('/api/metrics'), [])
  const { busy, run } = useAction()
  const toast = useToast()
  const c = r.config as Record<string, unknown>
  const set = (k: string, v: unknown) => setR((x) => ({ ...x, config: { ...x.config, [k]: v } }))
  const payload = useMemo(() => {
    const config = Object.fromEntries(Object.entries(r.config).filter(([, v]) => v !== '' && v !== undefined))
    return { ...r, name: r.name.trim() || 'Untitled rule', config }
  }, [r])
  const debounced = useDebounced(payload, 450)

  useEffect(() => {
    let alive = true
    post<Preview>('/api/rules/preview', debounced).then((p) => { if (alive) { setPreview(p); setPreviewErr(null) } }).catch((e: Error) => alive && setPreviewErr(e.message))
    return () => { alive = false }
  }, [debounced])

  const switchType = (type: RuleType) => setR((x) => ({ ...x, type, autoResolve: type !== 'match', config: { ...DEFAULTS[type] } }))
  const save = () => run(async () => {
    if (!r.name.trim()) { toast('Give the rule a name', 'err'); return }
    await (id ? put(`/api/rules/${id}`, payload) : post('/api/rules', payload))
    onSaved()
  }, id ? 'Rule updated' : 'Rule created')

  const metricInput = (
    <Field label="Metric" hint={<>A numeric metric you send, or <code>event:&lt;type&gt;</code> to count events.</>}>
      <input list="g-metrics" value={String(c.metric ?? '')} onChange={(e) => set('metric', e.target.value)} placeholder="event:order.failed" />
      <datalist id="g-metrics">{metrics.data?.map((m) => <option key={m.metric} value={m.metric}>{m.n.toLocaleString()} samples</option>)}</datalist>
    </Field>
  )
  const aggSelect = (
    <Field label="Aggregate"><select value={String(c.agg)} onChange={(e) => set('agg', e.target.value)}>{['count', 'sum', 'avg', 'min', 'max'].map((a) => <option key={a}>{a}</option>)}</select></Field>
  )
  const windowInput = (label = 'Window (minutes)', max = 1440) => (
    <Field label={label}><input type="number" min={1} max={max} value={String(c.windowMin ?? '')} onChange={(e) => set('windowMin', num(e.target.value))} /></Field>
  )
  const dirSelect = (
    <Field label="Direction"><select value={String(c.direction)} onChange={(e) => set('direction', e.target.value)}><option value="up">Up (spike)</option><option value="down">Down (drop)</option><option value="either">Either</option></select></Field>
  )
  const sourceInput = (
    <Field label="Source filter (optional)"><input value={String(c.source ?? '')} onChange={(e) => set('source', e.target.value)} placeholder="any source" /></Field>
  )

  return (
    <Modal open onClose={onClose} wide title={id ? 'Edit rule' : 'New rule'} footer={<>
      <button className="k-btn k-btn-ghost" onClick={onClose}>Cancel</button>
      <button className="k-btn k-btn-primary" disabled={busy} onClick={save}>{id ? 'Save changes' : 'Create rule'}</button>
    </>}>
      <div className="g-builder">
        <div className="g-builder-form">
          <Field label="Name"><input autoFocus value={r.name} maxLength={100} onChange={(e) => setR({ ...r, name: e.target.value })} placeholder="e.g. Checkout latency" /></Field>
          <div className="g-typepick" role="radiogroup" aria-label="Rule type">
            {TYPES.map((t) => {
              const locked = !!t.feature && !canZ
              return (
                <button key={t.id} type="button" role="radio" aria-checked={r.type === t.id} className={cx(r.type === t.id && 'is-active', locked && 'is-locked')} onClick={() => switchType(t.id)} title={locked ? 'Scale plan' : t.text}>
                  <span>{t.icon}</span><b>{t.label}</b><em>{locked ? '🔒 Scale' : t.text}</em>
                </button>
              )
            })}
          </div>

          <div className="k-grid-2">
            {r.type === 'threshold' && <>
              {metricInput}{aggSelect}
              <Field label="Condition"><div className="k-row">
                <select value={String(c.op)} onChange={(e) => set('op', e.target.value)} style={{ width: 90 }}><option value="gt">&gt;</option><option value="gte">≥</option><option value="lt">&lt;</option><option value="lte">≤</option></select>
                <input type="number" value={String(c.value ?? '')} onChange={(e) => set('value', num(e.target.value))} />
              </div></Field>
              {windowInput()}
              {sourceInput}
              <Field label="Per subject" hint="One alert per endpoint, merchant, driver…"><Switch label="Evaluate per subject" checked={!!c.perSubject} onChange={(v) => set('perSubject', v)} /></Field>
            </>}
            {r.type === 'rate' && <>
              {metricInput}{aggSelect}{windowInput()}{dirSelect}
              <Field label="Change (%)"><input type="number" min={1} value={String(c.pct ?? '')} onChange={(e) => set('pct', num(e.target.value))} /></Field>
              <Field label="Min baseline" hint="Ignore tiny numbers (e.g. 1 → 3 is +200%)."><input type="number" min={0} value={String(c.minBaseline ?? '')} onChange={(e) => set('minBaseline', e.target.value === '' ? undefined : num(e.target.value))} /></Field>
              {sourceInput}
            </>}
            {r.type === 'zscore' && <>
              {metricInput}{aggSelect}{windowInput('Window (minutes)', 240)}
              <Field label="Baseline windows" hint={`Compares against the previous ${Number(c.baselineWindows) * Number(c.windowMin) || 0} minutes.`}><input type="number" min={4} max={288} value={String(c.baselineWindows ?? '')} onChange={(e) => set('baselineWindows', num(e.target.value))} /></Field>
              <Field label="z threshold (σ)"><input type="number" min={1} max={20} step={0.5} value={String(c.z ?? '')} onChange={(e) => set('z', num(e.target.value))} /></Field>
              {dirSelect}
            </>}
            {r.type === 'stale' && <>
              {metricInput}
              <Field label="Silent for (minutes)"><input type="number" min={1} value={String(c.minutes ?? '')} onChange={(e) => set('minutes', num(e.target.value))} /></Field>
              {sourceInput}
            </>}
            {r.type === 'match' && <>
              <Field label="Event type" hint="Use * as a wildcard, e.g. payment.*"><input value={String(c.eventType ?? '')} onChange={(e) => set('eventType', e.target.value)} /></Field>
              {sourceInput}
            </>}
          </div>
          {r.type === 'match' && <Conditions value={(c.conditions as Condition[]) ?? []} onChange={(v) => set('conditions', v)} />}

          <div className="k-grid-2">
            <Field label="Severity"><select value={r.severity} onChange={(e) => setR({ ...r, severity: e.target.value as Severity })}><option value="info">Info</option><option value="warn">Warn</option><option value="critical">Critical</option></select></Field>
            <Field label="Cooldown (seconds)" hint="Minimum gap between alerts for the same subject."><input type="number" min={0} max={86400} value={r.cooldownSec} onChange={(e) => setR({ ...r, cooldownSec: num(e.target.value) })} /></Field>
          </div>
          {r.type !== 'match' && <div className="k-row"><Switch label="Auto-resolve" checked={r.autoResolve} onChange={(v) => setR({ ...r, autoResolve: v })} /><span>Auto-resolve the incident when the condition clears</span></div>}
        </div>

        <aside className="g-preview" aria-live="polite">
          <h4>Live preview · last 24h</h4>
          {previewErr ? <p className="g-err g-small">{previewErr}</p> : !preview ? <Skeleton rows={3} /> : <>
            <div className="g-preview-num"><strong>{preview.fires}</strong><span>time{preview.fires === 1 ? '' : 's'} this rule would have fired</span></div>
            <AreaChart data={preview.points.map((p) => p.value)} firing={preview.points.map((p) => p.firing)} height={110} label="Rule preview" />
            <div className="g-axis"><span>-24h</span><span>-12h</span><span>now</span></div>
            <p className="k-muted g-small">{preview.description}</p>
            {preview.fires > 48 && <p className="g-warn g-small">⚠ That's noisy — consider a higher threshold, a longer window or a cooldown.</p>}
            {preview.fires === 0 && <p className="k-muted g-small">Wouldn't have fired on recent data. That's fine for rare events like SOS.</p>}
          </>}
        </aside>
      </div>
    </Modal>
  )
}

function Conditions({ value, onChange }: { value: Condition[]; onChange: (v: Condition[]) => void }) {
  const upd = (i: number, k: keyof Condition, v: unknown) => onChange(value.map((c, j) => (j === i ? { ...c, [k]: v } : c)))
  return (
    <div className="g-conds">
      <span className="k-field-label">Conditions (all must match)</span>
      {value.map((c, i) => (
        <div key={i} className="k-row">
          <input aria-label="Field" value={c.field} onChange={(e) => upd(i, 'field', e.target.value)} placeholder="data.amount" />
          <select aria-label="Operator" value={c.op} onChange={(e) => upd(i, 'op', e.target.value)} style={{ width: 120 }}>
            {['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'contains', 'exists'].map((o) => <option key={o}>{o}</option>)}
          </select>
          {c.op !== 'exists' && <input aria-label="Value" value={String(c.value ?? '')} onChange={(e) => upd(i, 'value', e.target.value !== '' && !Number.isNaN(Number(e.target.value)) ? Number(e.target.value) : e.target.value)} placeholder="5000" />}
          <button type="button" className="k-icon-btn" aria-label="Remove condition" onClick={() => onChange(value.filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      {value.length < 10 && <button type="button" className="k-btn k-btn-sm k-btn-ghost" onClick={() => onChange([...value, { field: 'data.', op: 'eq', value: '' }])}>＋ Add condition</button>}
    </div>
  )
}
