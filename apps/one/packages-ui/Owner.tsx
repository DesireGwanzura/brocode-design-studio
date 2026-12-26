import { useState, type ReactNode } from 'react'
import { del, get, money, patch, post, put, timeAgo } from './api.ts'
import { useSession, type Plan } from './session.tsx'
import { pretty } from './Billing.tsx'
import { Campaigns } from './Communications.tsx'
import { Badge, BarChart, Empty, Field, Modal, Spinner, Stat, Switch, Tabs, useAction, useAsync, useToast } from './primitives.tsx'

type Tab = 'overview' | 'accounts' | 'users' | 'plans' | 'discounts' | 'invoices' | 'integrations' | 'keys' | 'gaia' | 'outbox' | 'audit' | 'settings' | string

export function OwnerConsole({ extraTabs = [] }: { extraTabs?: { id: string; label: string; render: () => ReactNode }[] }) {
  const [tab, setTab] = useState<Tab>('overview')
  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: '📊 Overview' }, { id: 'accounts', label: '🏢 Accounts' }, { id: 'users', label: '👤 Users' },
    { id: 'plans', label: '💳 Plans & pricing' }, { id: 'discounts', label: '🎁 Discounts' }, { id: 'invoices', label: '🧾 Invoices' },
    { id: 'campaigns', label: 'Promotions & broadcasts' },
    ...extraTabs.map((t) => ({ id: t.id, label: t.label })),
    { id: 'integrations', label: '🔌 Integrations' }, { id: 'keys', label: '🔑 API keys' }, { id: 'gaia', label: '🌍 GAIA link' },
    { id: 'outbox', label: '📨 Outbox' }, { id: 'audit', label: '🛡️ Audit' }, { id: 'settings', label: '⚙️ Settings' },
  ]
  const extra = extraTabs.find((t) => t.id === tab)
  return (
    <div className="k-owner">
      <nav className="k-owner-nav" aria-label="Owner console">
        <div className="k-owner-title"><span>👑</span> Owner console</div>
        {tabs.map((t) => <button key={t.id} className={tab === t.id ? 'is-active' : ''} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </nav>
      <div className="k-owner-body">
        {tab === 'overview' && <Overview />}
        {tab === 'accounts' && <Accounts />}
        {tab === 'users' && <Users />}
        {tab === 'plans' && <Plans />}
        {tab === 'discounts' && <Discounts />}
        {tab === 'campaigns' && <Campaigns />}
        {tab === 'invoices' && <Invoices />}
        {tab === 'integrations' && <Integrations />}
        {tab === 'keys' && <ApiKeys />}
        {tab === 'gaia' && <GaiaLink />}
        {tab === 'outbox' && <Outbox />}
        {tab === 'audit' && <Audit />}
        {tab === 'settings' && <Settings />}
        {extra?.render()}
      </div>
    </div>
  )
}

type OverviewData = { mrr: number; currency: string; users: number; accounts: number; byStatus: Record<string, number>; byPlan: Record<string, number>; signups: { d: string; n: number }[]; revenue: { d: string; n: number }[]; openInvoices: { n: number; t: number }; auditOk: boolean; jobs: { name: string; everyMs: number; lastRun: string | null; lastError: string | null }[] }

function Overview() {
  const { data, reload } = useAsync(() => get<OverviewData>('/api/owner/overview'), [])
  const { run } = useAction()
  if (!data) return <Spinner />
  return (
    <div className="k-stack-lg">
      <h1>Business at a glance</h1>
      <div className="k-stats">
        <Stat label="Monthly recurring revenue" value={money(data.mrr)} trend={data.revenue.map((r) => r.n)} />
        <Stat label="Accounts" value={data.accounts} hint={`${data.users} users`} trend={data.signups.map((s) => s.n)} />
        <Stat label="Open invoices" value={data.openInvoices.n} hint={money(data.openInvoices.t)} />
        <Stat label="Blocked" value={data.byStatus.blocked ?? 0} hint={`${data.byStatus.past_due ?? 0} past due`} />
      </div>
      <div className="k-grid-2">
        <section className="k-card"><h3>Sign-ups · 30 days</h3>{data.signups.length ? <BarChart data={data.signups.map((s) => ({ label: s.d.slice(8), value: s.n }))} /> : <p className="k-muted">No sign-ups yet</p>}</section>
        <section className="k-card"><h3>Revenue · 30 days</h3>{data.revenue.length ? <BarChart data={data.revenue.map((s) => ({ label: s.d.slice(8), value: s.n }))} format={(n) => money(n)} /> : <p className="k-muted">No payments yet</p>}</section>
      </div>
      <div className="k-grid-2">
        <section className="k-card">
          <h3>Subscriptions by plan</h3>
          <ul className="k-list">{Object.entries(data.byPlan).map(([k, v]) => <li key={k} className="k-row-between"><span>{k}</span><strong>{v}</strong></li>)}</ul>
          <h3>By status</h3>
          <div className="k-row k-wrap">{Object.entries(data.byStatus).map(([k, v]) => <Badge key={k} tone={k === 'blocked' ? 'err' : k === 'past_due' ? 'warn' : 'ok'}>{pretty(k)}: {v}</Badge>)}</div>
        </section>
        <section className="k-card">
          <h3>Automations {data.auditOk ? <Badge tone="ok">Audit chain intact</Badge> : <Badge tone="err">Audit tamper detected</Badge>}</h3>
          <table className="k-table">
            <thead><tr><th>Job</th><th>Every</th><th>Last run</th><th /></tr></thead>
            <tbody>{data.jobs.map((j) => (
              <tr key={j.name}><td>{j.name}{j.lastError && <Badge tone="err">{j.lastError}</Badge>}</td><td>{j.everyMs >= 60000 ? `${j.everyMs / 60000}m` : `${j.everyMs / 1000}s`}</td><td>{timeAgo(j.lastRun)}</td>
                <td><button className="k-btn k-btn-sm k-btn-ghost" onClick={() => run(async () => { await post(`/api/owner/jobs/${j.name}/run`); reload() }, `${j.name} ran`)}>Run now</button></td></tr>
            ))}</tbody>
          </table>
        </section>
      </div>
    </div>
  )
}

type AccountRow = { id: string; name: string; status: string; blocked_reason: string | null; created_at: string; owner_name: string; owner_email: string | null; owner_phone: string | null; owner_role: string; plan_id: string | null; sub_status: string | null; interval: string; seats: number; members: number; owed: number; coupon_id: string | null }

function Accounts() {
  const [q, setQ] = useState('')
  const { data, reload } = useAsync(() => get<AccountRow[]>(`/api/owner/accounts?q=${encodeURIComponent(q)}`), [q])
  const plans = useAsync(() => get<Plan[]>('/api/owner/plans'), [])
  const coupons = useAsync(() => get<{ id: string; code: string; active: number }[]>('/api/owner/coupons'), [])
  const { run } = useAction()
  return (
    <div className="k-stack">
      <div className="k-row-between"><h1>Accounts</h1><input className="k-search" placeholder="Search name, email, phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search accounts" /></div>
      <table className="k-table">
        <thead><tr><th>Account</th><th>Plan</th><th>Status</th><th>Owes</th><th>Actions</th></tr></thead>
        <tbody>
          {data?.map((a) => (
            <tr key={a.id}>
              <td><strong>{a.name}</strong><br /><small className="k-muted">{a.owner_email ?? a.owner_phone} · {a.owner_role} · {a.members} member(s)</small></td>
              <td>
                <select value={a.plan_id ?? ''} aria-label="Plan" onChange={(e) => run(async () => { await post(`/api/owner/accounts/${a.id}/plan`, { planId: e.target.value, interval: a.interval, seats: a.seats, comp: confirm('Comp this plan (void open invoices)?') }); reload() }, 'Plan updated')}>
                  {plans.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </td>
              <td><Badge tone={a.status === 'blocked' ? 'err' : a.sub_status === 'past_due' ? 'warn' : 'ok'}>{a.status === 'blocked' ? `Blocked (${a.blocked_reason})` : pretty(a.sub_status ?? 'active')}</Badge></td>
              <td>{a.owed ? money(a.owed) : '—'}</td>
              <td className="k-row">
                {a.owner_role !== 'owner' && (a.status === 'blocked'
                  ? <button className="k-btn k-btn-sm" onClick={() => run(async () => { await post(`/api/owner/accounts/${a.id}/status`, { status: 'active' }); reload() }, 'Unblocked')}>Unblock</button>
                  : <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => { const reason = prompt('Reason for blocking?', 'manual'); if (reason) run(async () => { await post(`/api/owner/accounts/${a.id}/status`, { status: 'blocked', reason }); reload() }, 'Blocked') }}>Block</button>)}
                <select aria-label="Grant discount" value="" onChange={(e) => e.target.value && run(async () => { await post(`/api/owner/coupons/${e.target.value}/grant`, { accountId: a.id }); reload() }, 'Discount granted')}>
                  <option value="">🎁 Grant…</option>
                  {coupons.data?.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
                </select>
                <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => run(async () => { await post(`/api/owner/accounts/${a.id}/invoice`); reload() }, 'Invoice issued')}>Invoice</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Users() {
  const { data, reload } = useAsync(() => get<{ id: string; name: string; email: string | null; phone: string | null; role: string; disabled: number; totp_enabled: number; demo: boolean; created_at: string; last_seen_at: string | null }[]>('/api/owner/users'), [])
  const { config, me } = useSession()
  const { run } = useAction()
  const roles = [...new Set([...(config?.signupRoles ?? []), 'admin', 'support', 'member'])]
  return (
    <div className="k-stack">
      <h1>Users</h1>
      <table className="k-table">
        <thead><tr><th>User</th><th>Role</th><th>Security</th><th>Last seen</th><th /></tr></thead>
        <tbody>{data?.map((u) => (
          <tr key={u.id} className={u.disabled ? 'is-dim' : ''}>
            <td><strong>{u.name}</strong> {u.demo && <Badge>demo</Badge>}<br /><small className="k-muted">{u.email ?? u.phone}</small></td>
            <td>{u.role === 'owner' || u.id === me?.id ? <Badge tone="accent">{u.role}</Badge> : (
              <select value={u.role} aria-label="Role" onChange={(e) => run(async () => { await patch(`/api/owner/users/${u.id}`, { role: e.target.value }); reload() }, 'Role changed')}>
                {[...new Set([u.role, ...roles])].map((r) => <option key={r}>{r}</option>)}
              </select>)}</td>
            <td>{u.totp_enabled ? <Badge tone="ok">2FA</Badge> : <Badge>password</Badge>}</td>
            <td>{timeAgo(u.last_seen_at)}</td>
            <td>{u.role !== 'owner' && <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => run(async () => { await patch(`/api/owner/users/${u.id}`, { disabled: !u.disabled }); reload() }, u.disabled ? 'Enabled' : 'Disabled & signed out')}>{u.disabled ? 'Enable' : 'Disable'}</button>}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

type PlanEdit = Plan & { active: boolean; sort: number; subscribers?: number }
function Plans() {
  const { data, reload } = useAsync(() => get<PlanEdit[]>('/api/owner/plans'), [])
  const { refresh } = useSession()
  const [edit, setEdit] = useState<PlanEdit | null>(null)
  const { busy, run } = useAction()
  const blank: PlanEdit = { id: '', name: '', tagline: '', priceMonthly: 0, priceAnnual: 0, currency: 'ZAR', features: [], limits: {}, isFree: false, trialDays: 0, active: true, sort: 99 }
  return (
    <div className="k-stack">
      <div className="k-row-between"><h1>Plans & pricing</h1><button className="k-btn k-btn-primary" onClick={() => setEdit(blank)}>＋ New plan</button></div>
      <p className="k-muted">Price changes apply to new invoices immediately. Existing subscribers are billed the new price at their next renewal.</p>
      <div className="k-plans">
        {data?.map((p) => (
          <article key={p.id} className="k-plan">
            <div className="k-row-between"><h3>{p.name}</h3>{!p.active && <Badge>hidden</Badge>}</div>
            <p className="k-muted">{p.tagline}</p>
            <div className="k-plan-price"><strong>{p.isFree ? 'Free' : money(p.priceMonthly)}</strong>{!p.isFree && <span>/mo · {money(p.priceAnnual)}/yr</span>}</div>
            <p><Badge tone="accent">{p.subscribers} subscribers</Badge> {!!p.trialDays && <Badge>{p.trialDays}d trial</Badge>}</p>
            <ul>{p.features.map((f) => <li key={f}>✓ {pretty(f)}</li>)}{Object.entries(p.limits).map(([k, v]) => <li key={k} className="k-muted">{k}: {v}</li>)}</ul>
            <button className="k-btn k-btn-block" onClick={() => setEdit(p)}>Edit</button>
          </article>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? `Edit ${edit.name}` : 'New plan'} wide
        footer={<button className="k-btn k-btn-primary" disabled={busy} onClick={() => edit && run(async () => {
          await put('/api/owner/plans', { ...edit, id: edit.id || undefined })
          setEdit(null); reload(); await refresh()
        }, 'Plan saved')}>Save plan</button>}>
        {edit && (
          <div className="k-grid-2">
            <Field label="Name"><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Tagline"><input value={edit.tagline} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} /></Field>
            <Field label="Monthly price (R)"><input type="number" min={0} step="0.01" value={edit.priceMonthly / 100} onChange={(e) => setEdit({ ...edit, priceMonthly: Math.round(Number(e.target.value) * 100) })} /></Field>
            <Field label="Annual price (R)" hint={edit.priceMonthly ? `${Math.round((1 - edit.priceAnnual / (edit.priceMonthly * 12)) * 100)}% annual saving` : undefined}><input type="number" min={0} step="0.01" value={edit.priceAnnual / 100} onChange={(e) => setEdit({ ...edit, priceAnnual: Math.round(Number(e.target.value) * 100) })} /></Field>
            <Field label="Trial days"><input type="number" min={0} max={90} value={edit.trialDays} onChange={(e) => setEdit({ ...edit, trialDays: Number(e.target.value) })} /></Field>
            <Field label="Sort order"><input type="number" value={edit.sort} onChange={(e) => setEdit({ ...edit, sort: Number(e.target.value) })} /></Field>
            <Field label="Features" hint="One per line. These unlock functionality in the app."><textarea rows={6} value={edit.features.join('\n')} onChange={(e) => setEdit({ ...edit, features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })} /></Field>
            <Field label="Monthly limits" hint="metric=number per line, -1 = unlimited"><textarea rows={6} value={Object.entries(edit.limits).map(([k, v]) => `${k}=${v}`).join('\n')}
              onChange={(e) => setEdit({ ...edit, limits: Object.fromEntries(e.target.value.split('\n').map((l) => l.split('=')).filter((x) => x[0]?.trim() && !isNaN(Number(x[1]))).map(([k, v]) => [k.trim(), Number(v)])) })} /></Field>
            <label className="k-row"><Switch checked={edit.isFree} onChange={(v) => setEdit({ ...edit, isFree: v })} label="Free plan" /> Free tier</label>
            <label className="k-row"><Switch checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} label="Visible" /> Visible to customers</label>
          </div>
        )}
      </Modal>
    </div>
  )
}

type Coupon = { id: string; code: string; name: string; percent_off: number | null; amount_off: number | null; duration_months: number; max_redemptions: number | null; redeemed: number; expires_at: string | null; active: number }
type Rule = { id: string; name: string; code: string; coupon_name: string; criteria: Record<string, unknown>; active: number; last_run_at: string | null; applied_count: number }

function Discounts() {
  const coupons = useAsync(() => get<Coupon[]>('/api/owner/coupons'), [])
  const rules = useAsync(() => get<Rule[]>('/api/owner/rules'), [])
  const plans = useAsync(() => get<Plan[]>('/api/owner/plans'), [])
  const [cform, setC] = useState({ code: '', name: '', kind: 'percent', value: 20, durationMonths: 3, maxRedemptions: '', expiresAt: '' })
  const [rform, setR] = useState({ name: '', couponId: '', planIds: [] as string[], interval: '', minAccountAgeDays: '', maxAccountAgeDays: '', minSeats: '', minPaidInvoices: '', usageMetric: '', usageValue: '', countries: '', onlyFree: false, onlyPaid: false, noOpenInvoices: true })
  const [preview, setPreview] = useState<number | null>(null)
  const { busy, run } = useAction()
  const toast = useToast()
  const criteria = () => {
    const n = (s: string) => (s === '' ? undefined : Number(s))
    return {
      planIds: rform.planIds.length ? rform.planIds : undefined, interval: rform.interval || undefined,
      minAccountAgeDays: n(rform.minAccountAgeDays), maxAccountAgeDays: n(rform.maxAccountAgeDays), minSeats: n(rform.minSeats), minPaidInvoices: n(rform.minPaidInvoices),
      minUsage: rform.usageMetric && rform.usageValue ? { metric: rform.usageMetric, value: Number(rform.usageValue) } : undefined,
      countries: rform.countries ? rform.countries.split(',').map((c) => c.trim().toUpperCase()).filter(Boolean) : undefined,
      onlyFree: rform.onlyFree || undefined, onlyPaid: rform.onlyPaid || undefined, noOpenInvoices: rform.noOpenInvoices || undefined,
    }
  }
  const describe = (c: Record<string, unknown>) => Object.entries(c).map(([k, v]) => `${pretty(k)}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' · ') || 'Everyone'

  return (
    <div className="k-stack-lg">
      <h1>Discounts & automation</h1>
      <div className="k-grid-2">
        <section className="k-card k-stack">
          <h3>Create a coupon</h3>
          <div className="k-grid-2">
            <Field label="Code"><input value={cform.code} onChange={(e) => setC({ ...cform, code: e.target.value.toUpperCase() })} placeholder="WINTER25" /></Field>
            <Field label="Name"><input value={cform.name} onChange={(e) => setC({ ...cform, name: e.target.value })} placeholder="Winter special" /></Field>
            <Field label="Type"><select value={cform.kind} onChange={(e) => setC({ ...cform, kind: e.target.value })}><option value="percent">% off</option><option value="amount">Rand off</option></select></Field>
            <Field label={cform.kind === 'percent' ? 'Percent' : 'Amount (R)'}><input type="number" min={1} value={cform.value} onChange={(e) => setC({ ...cform, value: Number(e.target.value) })} /></Field>
            <Field label="Months"><input type="number" min={1} max={36} value={cform.durationMonths} onChange={(e) => setC({ ...cform, durationMonths: Number(e.target.value) })} /></Field>
            <Field label="Max uses"><input type="number" min={1} value={cform.maxRedemptions} onChange={(e) => setC({ ...cform, maxRedemptions: e.target.value })} placeholder="unlimited" /></Field>
            <Field label="Expires"><input type="date" value={cform.expiresAt} onChange={(e) => setC({ ...cform, expiresAt: e.target.value })} /></Field>
          </div>
          <button className="k-btn k-btn-primary" disabled={busy || !cform.code || !cform.name} onClick={() => run(async () => {
            await post('/api/owner/coupons', {
              code: cform.code, name: cform.name, durationMonths: cform.durationMonths,
              percentOff: cform.kind === 'percent' ? cform.value : null, amountOff: cform.kind === 'amount' ? Math.round(cform.value * 100) : null,
              maxRedemptions: cform.maxRedemptions ? Number(cform.maxRedemptions) : null, expiresAt: cform.expiresAt ? new Date(cform.expiresAt).toISOString() : null,
            })
            setC({ ...cform, code: '', name: '' }); coupons.reload()
          }, 'Coupon created')}>Create coupon</button>
        </section>

        <section className="k-card k-stack">
          <h3>Automate: who gets a discount?</h3>
          <p className="k-fine">Rules run every 15 minutes. Matching accounts get the coupon once, are notified automatically, and discounts never stack.</p>
          <div className="k-grid-2">
            <Field label="Rule name"><input value={rform.name} onChange={(e) => setR({ ...rform, name: e.target.value })} placeholder="Win back new sign-ups" /></Field>
            <Field label="Coupon"><select value={rform.couponId} onChange={(e) => setR({ ...rform, couponId: e.target.value })}><option value="">Choose…</option>{coupons.data?.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}</select></Field>
            <Field label="Plans"><select multiple value={rform.planIds} onChange={(e) => setR({ ...rform, planIds: [...e.target.selectedOptions].map((o) => o.value) })}>{plans.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
            <Field label="Billing interval"><select value={rform.interval} onChange={(e) => setR({ ...rform, interval: e.target.value })}><option value="">Any</option><option value="monthly">Monthly</option><option value="annual">Annual</option></select></Field>
            <Field label="Account age ≥ days"><input type="number" min={0} value={rform.minAccountAgeDays} onChange={(e) => setR({ ...rform, minAccountAgeDays: e.target.value })} /></Field>
            <Field label="Account age ≤ days"><input type="number" min={0} value={rform.maxAccountAgeDays} onChange={(e) => setR({ ...rform, maxAccountAgeDays: e.target.value })} /></Field>
            <Field label="Seats ≥"><input type="number" min={1} value={rform.minSeats} onChange={(e) => setR({ ...rform, minSeats: e.target.value })} /></Field>
            <Field label="Paid invoices ≥ (loyalty)"><input type="number" min={0} value={rform.minPaidInvoices} onChange={(e) => setR({ ...rform, minPaidInvoices: e.target.value })} /></Field>
            <Field label="Usage metric"><input value={rform.usageMetric} onChange={(e) => setR({ ...rform, usageMetric: e.target.value })} placeholder="messages" /></Field>
            <Field label="Usage this month ≥"><input type="number" value={rform.usageValue} onChange={(e) => setR({ ...rform, usageValue: e.target.value })} /></Field>
            <Field label="Countries" hint="ISO codes, comma separated"><input value={rform.countries} onChange={(e) => setR({ ...rform, countries: e.target.value })} placeholder="ZA, NA, BW" /></Field>
            <div className="k-stack">
              <label className="k-row"><Switch checked={rform.onlyFree} onChange={(v) => setR({ ...rform, onlyFree: v, onlyPaid: v ? false : rform.onlyPaid })} label="Only free" /> Free accounts (upsell)</label>
              <label className="k-row"><Switch checked={rform.onlyPaid} onChange={(v) => setR({ ...rform, onlyPaid: v, onlyFree: v ? false : rform.onlyFree })} label="Only paid" /> Paying accounts</label>
              <label className="k-row"><Switch checked={rform.noOpenInvoices} onChange={(v) => setR({ ...rform, noOpenInvoices: v })} label="Good standing" /> In good standing</label>
            </div>
          </div>
          <div className="k-row">
            <button className="k-btn k-btn-ghost" onClick={() => run(async () => setPreview((await post<{ count: number }>('/api/owner/rules/preview', { criteria: criteria() })).count))}>Preview audience</button>
            {preview !== null && <Badge tone="accent">{preview} account(s) match now</Badge>}
            <button className="k-btn k-btn-primary" disabled={busy || !rform.name || !rform.couponId} onClick={() => run(async () => { await post('/api/owner/rules', { name: rform.name, couponId: rform.couponId, criteria: criteria() }); rules.reload(); toast('Rule is live — it runs automatically', 'ok') })}>Save automation</button>
          </div>
        </section>
      </div>

      <section className="k-card">
        <h3>Automations</h3>
        {!rules.data?.length ? <Empty icon="🤖" title="No automations yet">Create a rule above — for example, 20% off for accounts with 6+ paid invoices.</Empty> : (
          <table className="k-table">
            <thead><tr><th>Rule</th><th>Coupon</th><th>Criteria</th><th>Applied</th><th>Last run</th><th /></tr></thead>
            <tbody>{rules.data.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.name}</strong></td><td><Badge tone="accent">{r.code}</Badge></td><td className="k-fine">{describe(r.criteria)}</td><td>{r.applied_count}</td><td>{timeAgo(r.last_run_at)}</td>
                <td className="k-row">
                  <Switch checked={!!r.active} onChange={(v) => run(async () => { await patch(`/api/owner/rules/${r.id}`, { active: v }); rules.reload() })} label="Active" />
                  <button className="k-btn k-btn-sm" onClick={() => run(async () => { const x = await post<{ applied: number }>(`/api/owner/rules/${r.id}/run`); rules.reload(); toast(`Applied to ${x.applied} account(s)`, 'ok') })}>Run now</button>
                  <button className="k-icon-btn" aria-label="Delete rule" onClick={() => confirm('Delete this automation?') && run(async () => { await del(`/api/owner/rules/${r.id}`); rules.reload() })}>🗑</button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>

      <section className="k-card">
        <h3>Coupons</h3>
        <table className="k-table">
          <thead><tr><th>Code</th><th>Discount</th><th>Duration</th><th>Used</th><th>Expires</th><th>Active</th></tr></thead>
          <tbody>{coupons.data?.map((c) => (
            <tr key={c.id}><td><strong>{c.code}</strong><br /><small className="k-muted">{c.name}</small></td><td>{c.percent_off ? `${c.percent_off}%` : money(c.amount_off ?? 0)}</td><td>{c.duration_months} mo</td>
              <td>{c.redeemed}{c.max_redemptions ? ` / ${c.max_redemptions}` : ''}</td><td>{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : '—'}</td>
              <td><Switch checked={!!c.active} onChange={(v) => run(async () => { await patch(`/api/owner/coupons/${c.id}`, { active: v }); coupons.reload() })} label="Active" /></td></tr>
          ))}</tbody>
        </table>
      </section>
    </div>
  )
}

function Invoices() {
  const [status, setStatus] = useState('')
  const { data, reload } = useAsync(() => get<{ id: string; number: string; account_name: string; total: number; discount: number; currency: string; status: string; due_at: string; created_at: string }[]>(`/api/owner/invoices${status ? `?status=${status}` : ''}`), [status])
  const { run } = useAction()
  return (
    <div className="k-stack">
      <div className="k-row-between"><h1>Invoices</h1>
        <Tabs value={status} onChange={setStatus} items={[{ id: '', label: 'All' }, { id: 'open', label: 'Open' }, { id: 'paid', label: 'Paid' }, { id: 'void', label: 'Void' }]} />
      </div>
      <table className="k-table">
        <thead><tr><th>#</th><th>Account</th><th>Total</th><th>Status</th><th>Due</th><th /></tr></thead>
        <tbody>{data?.map((i) => (
          <tr key={i.id}><td>{i.number}</td><td>{i.account_name}</td><td>{money(i.total, i.currency)}{i.discount > 0 && <small className="k-muted"> (−{money(i.discount)})</small>}</td>
            <td><Badge tone={i.status === 'paid' ? 'ok' : i.status === 'open' ? (i.due_at < new Date().toISOString() ? 'err' : 'warn') : 'neutral'}>{i.status === 'open' && i.due_at < new Date().toISOString() ? 'Overdue' : pretty(i.status)}</Badge></td>
            <td>{new Date(i.due_at).toLocaleDateString()}</td>
            <td className="k-row">{i.status === 'open' && <>
              <button className="k-btn k-btn-sm" onClick={() => run(async () => { await post(`/api/owner/invoices/${i.id}/mark-paid`); reload() }, 'Marked paid')}>Mark paid</button>
              <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => run(async () => { await post(`/api/owner/invoices/${i.id}/void`); reload() }, 'Voided')}>Void</button></>}</td></tr>
        ))}</tbody>
      </table>
    </div>
  )
}

type Integration = { provider: string; label: string; fields: string[]; secret: string; config: Record<string, string>; hasSecret: boolean; enabled: boolean; updatedAt: string | null }
function Integrations() {
  const { data, reload } = useAsync(() => get<Integration[]>('/api/owner/integrations'), [])
  const [edit, setEdit] = useState<(Integration & { newSecret: string }) | null>(null)
  const { busy, run } = useAction()
  const { refresh } = useSession()
  return (
    <div className="k-stack">
      <h1>Integrations & external access</h1>
      <p className="k-muted">Keys are encrypted at rest (AES-256-GCM) and never sent back to the browser. Until a provider is configured the app uses a safe sandbox.</p>
      <EmailDelivery key={data?.find((i) => i.provider === 'smtp' || i.provider === 'resend')?.updatedAt ?? 'none'} />
      <div className="k-cards">
        {data?.map((i) => (
          <article key={i.provider} className="k-card k-integ">
            <div className="k-row-between"><strong>{i.label}</strong>{i.enabled && (i.hasSecret || i.fields.some((f) => i.config[f])) ? <Badge tone="ok">Connected</Badge> : <Badge>Sandbox</Badge>}</div>
            <small className="k-muted">{i.updatedAt ? `Updated ${timeAgo(i.updatedAt)}` : 'Not configured'}</small>
            <div className="k-row">
              <button className="k-btn k-btn-sm" onClick={() => setEdit({ ...i, newSecret: '' })}>Configure</button>
              {i.updatedAt && <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => confirm(`Disconnect ${i.label}?`) && run(async () => { await del(`/api/owner/integrations/${i.provider}`); reload(); await refresh() }, 'Disconnected')}>Disconnect</button>}
            </div>
          </article>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.label ?? ''}
        footer={<button className="k-btn k-btn-primary" disabled={busy} onClick={() => edit && run(async () => {
          await put(`/api/owner/integrations/${edit.provider}`, { config: edit.config, secret: edit.newSecret || undefined, enabled: edit.enabled })
          setEdit(null); reload(); await refresh()
        }, 'Saved securely')}>Save</button>}>
        {edit && (
          <div className="k-stack">
            {edit.fields.map((f) => <Field key={f} label={pretty(f)}><input value={edit.config[f] ?? ''} onChange={(e) => setEdit({ ...edit, config: { ...edit.config, [f]: e.target.value } })} autoComplete="off" /></Field>)}
            <Field label={edit.secret} hint={edit.hasSecret ? 'A secret is stored. Leave blank to keep it.' : undefined}>
              <input type="password" value={edit.newSecret} onChange={(e) => setEdit({ ...edit, newSecret: e.target.value })} autoComplete="new-password" placeholder={edit.hasSecret ? '••••••••' : ''} />
            </Field>
            <label className="k-row"><Switch checked={edit.enabled || !edit.updatedAt} onChange={(v) => setEdit({ ...edit, enabled: v })} label="Enabled" /> Enabled</label>
            {['google', 'github', 'microsoft'].includes(edit.provider) && <p className="k-fine">Redirect URI: <code>{location.origin}/api/auth/oauth/{edit.provider}/callback</code></p>}
            {edit.provider === 'smtp' && <p className="k-fine">Gmail: host <code>smtp.gmail.com</code>, port <code>587</code>, your Gmail address as username and a 16-character <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer">app password</a> (requires 2-step verification). Outlook: <code>smtp-mail.outlook.com</code>. Brevo: <code>smtp-relay.brevo.com</code>. Port 465 uses implicit TLS; other ports require STARTTLS.</p>}
            {edit.provider === 'resend' && <p className="k-fine">Without a verified domain, Resend only delivers to your own Resend account address. Set “from” to an address on your verified domain.</p>}
            {edit.provider === 'paystack' && <p className="k-fine">Webhook URL: <code>{location.origin}/api/billing/webhook/paystack</code></p>}
          </div>
        )}
      </Modal>
    </div>
  )
}

type EmailStatus = { configured: boolean; provider: string | null; source: string | null; from: string | null; host: string | null }
function EmailDelivery() {
  const status = useAsync(() => get<EmailStatus>('/api/owner/email'), [])
  const [to, setTo] = useState('')
  const [result, setResult] = useState<{ status: string; error: string | null } | null>(null)
  const { busy, run } = useAction()
  const s = status.data
  return (
    <section className="k-card k-stack">
      <div className="k-row-between"><h3>✉️ Email delivery</h3>{s && (s.configured ? <Badge tone="ok">{s.provider === 'smtp' ? 'SMTP' : 'Resend'} · {s.source === 'server' ? 'server settings' : 'console'}</Badge> : <Badge tone="warn">Not configured</Badge>)}</div>
      {s && (s.configured
        ? <p className="k-muted">Verification codes, sign-in links, alerts and promotions are sent from <strong>{s.from}</strong> via {s.host}.</p>
        : <p className="k-muted">No email provider yet, so codes and broadcasts only appear in the Outbox. Configure <em>SMTP email</em> (works with a Gmail app password) or <em>Resend</em> below, or set <code>SMTP_*</code> server variables.</p>)}
      <form className="k-row k-wrap" onSubmit={(e) => { e.preventDefault(); run(async () => {
        const r = await post<{ status: string; error: string | null }>('/api/owner/email/test', to ? { to } : {})
        setResult(r); status.reload()
      }) }}>
        <input type="email" placeholder="Send test to (defaults to you)" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Test email recipient" />
        <button className="k-btn" disabled={busy}>Send test email</button>
      </form>
      {result && (result.status === 'sent'
        ? <p className="k-alert" role="status">✓ Sent. Check the inbox (and spam folder).</p>
        : result.status === 'dev-outbox'
          ? <p className="k-alert" role="status">No provider configured — the test landed in the Outbox only.</p>
          : <p className="k-alert k-alert-err" role="alert">Delivery failed: {result.error ?? 'unknown error'}</p>)}
    </section>
  )
}

function ApiKeys() {
  const { data, reload } = useAsync(() => get<{ id: string; name: string; prefix: string; scopes: string[]; last_used_at: string | null; revoked_at: string | null; expires_at: string | null; created_at: string }[]>('/api/owner/api-keys'), [])
  const [form, setForm] = useState({ name: '', scopes: 'read', days: '' })
  const [shown, setShown] = useState<string | null>(null)
  const { busy, run } = useAction()
  return (
    <div className="k-stack">
      <h1>API keys</h1>
      <p className="k-muted">Give external services scoped access. Keys are hashed — the full key is shown once.</p>
      <form className="k-row k-wrap" onSubmit={(e) => { e.preventDefault(); run(async () => {
        const r = await post<{ key: string }>('/api/owner/api-keys', { name: form.name, scopes: form.scopes.split(',').map((s) => s.trim()).filter(Boolean), expiresInDays: form.days ? Number(form.days) : undefined })
        setShown(r.key); setForm({ name: '', scopes: 'read', days: '' }); reload()
      }) }}>
        <input placeholder="Name (e.g. Zapier)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required aria-label="Key name" />
        <input placeholder="Scopes, comma separated" value={form.scopes} onChange={(e) => setForm({ ...form, scopes: e.target.value })} aria-label="Scopes" />
        <input type="number" placeholder="Expires in days" value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} aria-label="Expiry days" />
        <button className="k-btn k-btn-primary" disabled={busy}>Create key</button>
      </form>
      {shown && <div className="k-alert k-alert-ok"><strong>Copy this key now — it won't be shown again:</strong><code className="k-code">{shown}</code><button className="k-btn k-btn-sm" onClick={() => { void navigator.clipboard.writeText(shown); setShown(null) }}>Copy & hide</button></div>}
      <table className="k-table">
        <thead><tr><th>Name</th><th>Key</th><th>Scopes</th><th>Last used</th><th /></tr></thead>
        <tbody>{data?.map((k) => (
          <tr key={k.id} className={k.revoked_at ? 'is-dim' : ''}><td>{k.name}</td><td><code>{k.prefix}…</code></td><td>{k.scopes.map((s) => <Badge key={s}>{s}</Badge>)}</td><td>{timeAgo(k.last_used_at)}</td>
            <td>{k.revoked_at ? <Badge tone="err">revoked</Badge> : <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => confirm('Revoke this key? Services using it stop working immediately.') && run(async () => { await del(`/api/owner/api-keys/${k.id}`); reload() }, 'Revoked')}>Revoke</button>}</td></tr>
        ))}</tbody>
      </table>
    </div>
  )
}

function GaiaLink() {
  const { data, reload, error } = useAsync(() => get<{ configured: boolean; url: string | null; webhookConfigured: boolean; webhookUrl: string; queue: number; lastError: string | null; lastFlush: string | null }>('/api/owner/gaia'), [])
  const { run } = useAction()
  if (error) return <Empty icon="🌍" title="This app is the GAIA engine itself">Connect other apps to it from their owner consoles.</Empty>
  if (!data) return <Spinner />
  return (
    <div className="k-stack">
      <h1>GAIA link</h1>
      <p className="k-muted">GAIA runs in the background: this app streams events to it, and GAIA sends signed alerts back.</p>
      <div className="k-stats">
        <Stat label="Engine" value={data.configured ? 'Connected' : 'Not linked'} hint={data.url ?? 'Add URL + API key under Integrations → GAIA engine'} />
        <Stat label="Queued events" value={data.queue} hint={data.lastFlush ? `Last sent ${timeAgo(data.lastFlush)}` : 'Waiting'} />
        <Stat label="Webhooks" value={data.webhookConfigured ? 'Verified' : 'Off'} hint="Signing secret under Integrations" />
      </div>
      {data.lastError && <p className="k-alert k-alert-err">Last error: {data.lastError}</p>}
      <section className="k-card k-stack">
        <h3>Connect in 3 steps</h3>
        <ol className="k-steps">
          <li>In GAIA → <em>Keys</em>, create an API key with <code>events:write</code>. Paste it with the GAIA URL into <em>Integrations → GAIA engine</em>.</li>
          <li>In GAIA → <em>Webhooks</em>, add <code>{data.webhookUrl}</code>. Copy the signing secret into <em>Integrations → GAIA webhook signing secret</em>.</li>
          <li>Done. Events flow automatically, with retries if GAIA is unreachable.</li>
        </ol>
        <button className="k-btn" onClick={() => run(async () => { await post('/api/owner/gaia/flush'); reload() }, 'Flushed')}>Send queued events now</button>
      </section>
    </div>
  )
}

function Outbox() {
  const { data } = useAsync(() => get<{ id: string; channel: string; recipient: string; subject: string; body: string; status: string; error: string | null; created_at: string }[]>('/api/owner/outbox'), [])
  return (
    <div className="k-stack">
      <h1>Outbox</h1>
      <p className="k-muted">Every email and SMS the platform sends. Without an email provider (SMTP or Resend) or Twilio, messages stay here (dev outbox) so you can still demo sign-in links and codes. Codes in delivered emails are redacted.</p>
      <table className="k-table">
        <thead><tr><th>When</th><th>To</th><th>Message</th><th>Status</th></tr></thead>
        <tbody>{data?.map((m) => (
          <tr key={m.id}><td>{timeAgo(m.created_at)}</td><td>{m.channel === 'sms' ? '📱' : '✉️'} {m.recipient}</td><td><strong>{m.subject}</strong><br /><small className="k-muted k-break">{m.body}</small></td>
            <td><Badge tone={m.status === 'sent' ? 'ok' : m.status === 'failed' ? 'err' : 'neutral'}>{m.status}</Badge>{m.error && <><br /><small className="k-muted k-break">{m.error}</small></>}</td></tr>
        ))}</tbody>
      </table>
    </div>
  )
}

function Audit() {
  const { data } = useAsync(() => get<{ verify: { ok: boolean; count: number; brokenAt?: number }; entries: { seq: number; at: string; actor_name: string | null; action: string; target: string | null; ip: string | null; data: string }[] }>('/api/owner/audit'), [])
  if (!data) return <Spinner />
  return (
    <div className="k-stack">
      <h1>Audit trail</h1>
      <p>{data.verify.ok ? <Badge tone="ok">✓ Hash chain verified · {data.verify.count} entries</Badge> : <Badge tone="err">Chain broken at #{data.verify.brokenAt}</Badge>}</p>
      <table className="k-table">
        <thead><tr><th>#</th><th>When</th><th>Who</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
        <tbody>{data.entries.map((e) => (
          <tr key={e.seq}><td>{e.seq}</td><td>{timeAgo(e.at)}</td><td>{e.actor_name ?? 'system'}</td><td><code>{e.action}</code></td><td className="k-fine">{e.target}</td><td className="k-fine k-break">{e.data !== '{}' ? e.data : ''}</td></tr>
        ))}</tbody>
      </table>
    </div>
  )
}

function Settings() {
  const { data, reload } = useAsync(() => get<{ demo_enabled: boolean; grace_days: number; sandbox_payments: boolean; announcement: string }>('/api/owner/settings'), [])
  const [s, setS] = useState<typeof data>(null)
  const { busy, run } = useAction()
  const cur = s ?? data
  if (!cur) return <Spinner />
  return (
    <div className="k-stack">
      <h1>Settings</h1>
      <section className="k-card k-stack">
        <label className="k-row-between"><span><strong>Free demo sign-in</strong><br /><small className="k-muted">Lets anyone try the free tier instantly.</small></span><Switch checked={cur.demo_enabled} onChange={(v) => setS({ ...cur, demo_enabled: v })} label="Demo" /></label>
        <label className="k-row-between"><span><strong>Sandbox payments</strong><br /><small className="k-muted">Invoices can be paid without a real card (testing only).</small></span><Switch checked={cur.sandbox_payments} onChange={(v) => setS({ ...cur, sandbox_payments: v })} label="Sandbox" /></label>
        <Field label="Grace period before auto-block (days)"><input type="number" min={0} max={60} value={cur.grace_days} onChange={(e) => setS({ ...cur, grace_days: Number(e.target.value) })} /></Field>
        <Field label="Announcement banner" hint="Shown to every user. Leave empty to hide."><input value={cur.announcement} maxLength={300} onChange={(e) => setS({ ...cur, announcement: e.target.value })} /></Field>
        <button className="k-btn k-btn-primary" disabled={busy || !s} onClick={() => run(async () => { await put('/api/owner/settings', s); setS(null); reload() }, 'Settings saved')}>Save</button>
      </section>
    </div>
  )
}
