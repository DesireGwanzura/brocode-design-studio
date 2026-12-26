import { useState } from 'react'
import { get, money, post, timeAgo } from './api.ts'
import { useSession, type Plan } from './session.tsx'
import { Badge, cx, Modal, Spinner, useAction, useAsync } from './primitives.tsx'

type Invoice = { id: string; number: string; subtotal: number; discount: number; total: number; currency: string; status: string; description: string; due_at: string; paid_at: string | null; created_at: string }
type BillingInfo = {
  subscription: null | { plan_id: string; interval: string; seats: number; status: string; current_period_end: string; trial_ends_at: string | null; cancel_at_period_end: number; quote: { subtotal: number; discount: number; total: number; currency: string }; coupon: null | { code: string; name: string; percent_off: number | null; amount_off: number | null } }
  invoices: Invoice[]; usage: { metric: string; value: number }[]; limits: Record<string, number>; paymentProvider: string
}

const STATUS_TONE: Record<string, 'ok' | 'warn' | 'err' | 'neutral' | 'accent'> = { active: 'ok', trialing: 'accent', past_due: 'warn', blocked: 'err', paid: 'ok', open: 'warn', void: 'neutral' }
export const pretty = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

async function pay(invoiceId: string) {
  const r = await post<{ redirect?: string; ok?: boolean }>(`/api/billing/invoices/${invoiceId}/pay`)
  if (r.redirect) location.href = r.redirect
  return r
}

export function PlanGrid({ plans, current, onPick, interval }: { plans: Plan[]; current?: string; onPick: (p: Plan) => void; interval: 'monthly' | 'annual' }) {
  return (
    <div className="k-plans">
      {plans.map((p, i) => {
        const price = interval === 'annual' ? p.priceAnnual : p.priceMonthly
        const popular = !p.isFree && i === plans.findIndex((x) => !x.isFree)
        return (
          <article key={p.id} className={cx('k-plan', popular && 'is-popular', current === p.id && 'is-current')}>
            {popular && <span className="k-plan-flag">Most popular</span>}
            <h3>{p.name}</h3>
            <p className="k-muted">{p.tagline}</p>
            <div className="k-plan-price">
              {p.isFree ? <strong>Free</strong> : <><strong>{money(price, p.currency)}</strong><span>/{interval === 'annual' ? 'year' : 'month'}</span></>}
            </div>
            {interval === 'annual' && !p.isFree && p.priceMonthly * 12 > p.priceAnnual && <Badge tone="ok">Save {money(p.priceMonthly * 12 - p.priceAnnual, p.currency)}</Badge>}
            {!!p.trialDays && !p.isFree && <Badge tone="accent">{p.trialDays}-day free trial</Badge>}
            <ul>
              {p.features.map((f) => <li key={f}>✓ {pretty(f)}</li>)}
              {Object.entries(p.limits).map(([k, v]) => <li key={k} className="k-muted">{v < 0 ? 'Unlimited' : v} {pretty(k).toLowerCase()}/mo</li>)}
            </ul>
            <button className={cx('k-btn k-btn-block', current === p.id ? 'k-btn-ghost' : 'k-btn-primary')} disabled={current === p.id} onClick={() => onPick(p)}>
              {current === p.id ? 'Current plan' : p.isFree ? 'Switch to free' : 'Choose ' + p.name}
            </button>
          </article>
        )
      })}
    </div>
  )
}

export function BillingPage() {
  const { config, me, refresh } = useSession()
  const { data, loading, reload } = useAsync(() => get<BillingInfo>('/api/billing'), [])
  const [interval, setInterval] = useState<'monthly' | 'annual'>('monthly')
  const [code, setCode] = useState('')
  const { busy, run } = useAction()
  if (loading || !data || !config || !me) return <div className="k-center"><Spinner /></div>
  const sub = data.subscription
  const after = async () => { reload(); await refresh() }

  return (
    <div className="k-page k-stack-lg">
      <header className="k-page-head">
        <div><h1>Plan & billing</h1><p className="k-muted">Payments via {data.paymentProvider === 'paystack' ? 'Paystack' : 'sandbox (test mode)'}</p></div>
      </header>

      {sub && (
        <section className="k-card k-sub-summary">
          <div>
            <span className="k-muted">Current plan</span>
            <h2>{me.plan.name} <Badge tone={STATUS_TONE[sub.status]}>{pretty(sub.status)}</Badge></h2>
            <p className="k-muted">
              {sub.trial_ends_at ? `Trial ends ${new Date(sub.trial_ends_at).toLocaleDateString()}` : `${sub.cancel_at_period_end ? 'Ends' : 'Renews'} ${new Date(sub.current_period_end).toLocaleDateString()}`}
              {' · '}{sub.seats} seat{sub.seats > 1 ? 's' : ''} · {sub.interval}
            </p>
            {sub.coupon && <p><Badge tone="ok">🎁 {sub.coupon.name}: {sub.coupon.percent_off ? `${sub.coupon.percent_off}% off` : money(sub.coupon.amount_off ?? 0)}</Badge></p>}
          </div>
          <div className="k-sub-amount">
            {sub.quote.discount > 0 && <s className="k-muted">{money(sub.quote.subtotal, sub.quote.currency)}</s>}
            <strong>{money(sub.quote.total, sub.quote.currency)}</strong>
            <span className="k-muted">next bill</span>
            {!me.plan.isFree && (
              <button className="k-link" disabled={busy} onClick={() => run(async () => { await post('/api/billing/cancel', { resume: !!sub.cancel_at_period_end }); await after() }, sub.cancel_at_period_end ? 'Subscription resumed' : 'Cancels at period end')}>
                {sub.cancel_at_period_end ? 'Resume subscription' : 'Cancel at period end'}
              </button>
            )}
          </div>
        </section>
      )}

      {!!Object.keys(data.limits).length && (
        <section className="k-card">
          <h3>This month's usage</h3>
          <div className="k-usage">
            {Object.entries(data.limits).map(([metric, limit]) => {
              const used = data.usage.find((u) => u.metric === metric)?.value ?? 0
              const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0
              return (
                <div key={metric}>
                  <div className="k-row-between"><span>{pretty(metric)}</span><span className="k-muted">{used} / {limit < 0 ? '∞' : limit}</span></div>
                  <div className="k-meter"><span style={{ width: `${pct}%` }} className={cx(pct > 85 && 'is-hot')} /></div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section className="k-stack">
        <div className="k-row-between">
          <h3>Plans</h3>
          <div className="k-seg k-seg-sm">
            <button className={cx(interval === 'monthly' && 'is-active')} onClick={() => setInterval('monthly')}>Monthly</button>
            <button className={cx(interval === 'annual' && 'is-active')} onClick={() => setInterval('annual')}>Annual · save</button>
          </div>
        </div>
        <PlanGrid plans={config.plans} current={sub?.plan_id} interval={interval}
          onPick={(p) => run(async () => {
            const r = await post<{ invoiceId: string | null }>('/api/billing/subscribe', { planId: p.id, interval })
            if (r.invoiceId) await pay(r.invoiceId)
            await after()
          }, `You're on ${p.name}`)} />
      </section>

      <section className="k-card">
        <h3>Promo code</h3>
        <form className="k-row" onSubmit={(e) => { e.preventDefault(); run(async () => { await post('/api/billing/coupon', { code }); setCode(''); await after() }, 'Discount applied 🎉') }}>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. WELCOME20" aria-label="Promo code" />
          <button className="k-btn" disabled={busy || code.length < 3}>Apply</button>
        </form>
      </section>

      <section className="k-card">
        <h3>Invoices</h3>
        {!data.invoices.length ? <p className="k-muted">No invoices yet.</p> : (
          <table className="k-table">
            <thead><tr><th>Number</th><th>Description</th><th>Total</th><th>Status</th><th>Date</th><th /></tr></thead>
            <tbody>
              {data.invoices.map((i) => (
                <tr key={i.id}>
                  <td>{i.number}</td><td>{i.description}</td>
                  <td>{money(i.total, i.currency)}{i.discount > 0 && <small className="k-muted"> (−{money(i.discount, i.currency)})</small>}</td>
                  <td><Badge tone={STATUS_TONE[i.status]}>{pretty(i.status)}</Badge></td>
                  <td>{timeAgo(i.created_at)}</td>
                  <td>{i.status === 'open' && <button className="k-btn k-btn-sm k-btn-primary" disabled={busy} onClick={() => run(async () => { await pay(i.id); await after() }, 'Payment received — thank you!')}>Pay now</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}

/** Full-screen lock shown when the account is blocked for non-payment. */
export function BlockedScreen() {
  const { refresh, logout } = useSession()
  const { data } = useAsync(() => get<BillingInfo>('/api/billing'), [])
  const { busy, run } = useAction()
  const open = data?.invoices.filter((i) => i.status === 'open') ?? []
  const total = open.reduce((t, i) => t + i.total, 0)
  return (
    <div className="k-blocked">
      <div className="k-card k-stack">
        <div className="k-blocked-icon">🔒</div>
        <h1>Your account is paused</h1>
        <p className="k-muted">We couldn't collect payment and the grace period has ended. Settle the balance and everything is restored instantly — no data was lost.</p>
        {!!open.length && <p className="k-big">{money(total, open[0].currency)} outstanding</p>}
        {open.map((i) => (
          <button key={i.id} className="k-btn k-btn-primary k-btn-block" disabled={busy} onClick={() => run(async () => { await pay(i.id); await refresh() }, 'Welcome back!')}>
            Pay {i.number} · {money(i.total, i.currency)}
          </button>
        ))}
        <button className="k-link" onClick={logout}>Sign out</button>
      </div>
    </div>
  )
}

export function UpgradePrompt({ onOpenBilling }: { onOpenBilling: () => void }) {
  const { upgradeReason, clearUpgrade } = useSession()
  return (
    <Modal open={!!upgradeReason} onClose={clearUpgrade} title="Unlock more"
      footer={<><button className="k-btn k-btn-ghost" onClick={clearUpgrade}>Not now</button><button className="k-btn k-btn-primary" onClick={() => { clearUpgrade(); onOpenBilling() }}>See plans</button></>}>
      <div className="k-upgrade"><div className="k-upgrade-icon">🚀</div><p>{upgradeReason?.message}</p></div>
    </Modal>
  )
}

export function Announcement() {
  const { data } = useAsync(() => get<{ text: string }>('/api/announcement'), [])
  const [hidden, setHidden] = useState(false)
  if (!data?.text || hidden) return null
  return <div className="k-announce" role="note">{data.text}<button className="k-icon-btn" aria-label="Dismiss" onClick={() => setHidden(true)}>✕</button></div>
}
