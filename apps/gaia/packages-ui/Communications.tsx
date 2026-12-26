import { useEffect, useState } from 'react'
import { get, patch, post, timeAgo } from './api.ts'
import { useSession, type Me } from './session.tsx'
import { Badge, Empty, Field, Modal, Spinner, useAction, useAsync, useToast } from './primitives.tsx'

export function EmailVerification() {
  const { me, setMe, refresh } = useSession()
  const [challenge, setChallenge] = useState('')
  const [code, setCode] = useState('')
  const [development, setDevelopment] = useState(false)
  const { busy, run } = useAction()
  if (!me?.email) return null
  return <section className="k-card k-stack">
    <h3>Email ownership <Badge tone={me.emailVerified ? 'ok' : 'warn'}>{me.emailVerified ? 'Verified' : 'Not verified'}</Badge></h3>
    <p className="k-muted">{me.email}</p>
    {!me.emailVerified && <>
      <p>Verify your address with a one-time email code. Promotional email is separate and always optional.</p>
      {development && <p className="k-alert">Development delivery: the code is in the server console and owner Outbox. Real email needs a configured provider.</p>}
      {challenge && <form className="k-row" onSubmit={(event) => {
        event.preventDefault()
        void run(async () => {
          const result = await post<{ me: Me }>('/api/me/email/verify', { challengeId: challenge, code })
          setMe(result.me); await refresh()
        }, 'Email verified')
      }}>
        <Field label="6-digit code"><input className="k-otp" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} /></Field>
        <button className="k-btn k-btn-primary" disabled={busy}>Verify email</button>
      </form>}
      <button className="k-btn k-btn-soft" disabled={busy} onClick={() => run(async () => {
        const result = await post<{ challengeId: string; development: boolean }>('/api/me/email/start')
        setChallenge(result.challengeId); setCode(''); setDevelopment(result.development)
      }, 'Verification code requested')}>{challenge ? 'Send a fresh code' : 'Send verification code'}</button>
    </>}
  </section>
}

export function EmailVerificationScreen() {
  const { logout } = useSession()
  const { run } = useAction()
  return <main className="k-page k-stack-lg k-verification-page"><h1>One last step</h1><p>Verify your email to unlock your account.</p><EmailVerification /><button className="k-btn k-btn-ghost" onClick={() => run(logout)}>Sign out</button></main>
}

type Inbox = {
  preferences: { email: boolean; inApp: boolean; alerts?: boolean }; unread: number
  notifications: { id: string; title: string; body: string; link: string | null; created_at: string; read_at: string | null }[]
}

export function CommunicationsHub() {
  const { me, rt } = useSession()
  const [open, setOpen] = useState(false)
  const inbox = useAsync(() => get<Inbox>('/api/me/communications'), [me?.id])
  const { busy, run } = useAction()
  const toast = useToast()
  useEffect(() => {
    const timer = setInterval(inbox.reload, 30_000)
    const off = rt.on('notification', (message) => { inbox.reload(); toast(String(message.title ?? 'New update'), 'ok') })
    return () => { clearInterval(timer); off() }
  }, [rt, toast])
  return <>
    <button className="k-updates-trigger k-btn k-btn-primary" onClick={() => { setOpen(true); inbox.reload() }} aria-label={`Updates and email preferences${inbox.data?.unread ? `, ${inbox.data.unread} unread` : ''}`}>
      Updates {inbox.data?.unread ? <Badge>{inbox.data.unread}</Badge> : null}{me?.email && !me.emailVerified ? <Badge tone="warn">Verify email</Badge> : null}
    </button>
    <Modal open={open} onClose={() => setOpen(false)} title="Updates & preferences">
      <div className="k-stack-lg">
        <EmailVerification />
        {inbox.error ? <p className="k-alert k-alert-err" role="alert">{inbox.error.message}<button className="k-link" onClick={inbox.reload}>Retry</button></p> : !inbox.data ? <Spinner /> : <>
          <section className="k-card k-stack">
            <h3>Choose your promotions</h3><p className="k-muted">Off by default. Change these any time. Security, billing and applied-discount notices are transactional.</p>
            {(['email', 'inApp'] as const).map((channel) => <label key={channel} className="k-row"><input type="checkbox" checked={inbox.data!.preferences[channel]} disabled={busy} onChange={(event) => {
              const checked = event.target.checked
              void run(async () => { await patch('/api/me/communications', { ...inbox.data!.preferences, [channel]: checked }); inbox.reload() }, 'Preferences saved')
            }} />{channel === 'email' ? 'Email me discounts and promotions (verified address only)' : 'Show promotions in my in-app inbox'}</label>)}
            {inbox.data.preferences.alerts !== undefined && <label className="k-row"><input type="checkbox" checked={inbox.data.preferences.alerts} disabled={busy} onChange={(event) => {
              const checked = event.target.checked
              void run(async () => { await patch('/api/me/communications', { ...inbox.data!.preferences, alerts: checked }); inbox.reload() }, 'Preferences saved')
            }} />Email me critical operational alerts (always shown in-app)</label>}
          </section>
          <section className="k-stack">
            <div className="k-row-between"><h3>Your inbox</h3><button className="k-link" disabled={busy} onClick={() => run(async () => { await post('/api/me/notifications/read', {}); inbox.reload() })}>Mark all read</button></div>
            {!inbox.data.notifications.length ? <Empty title="You're all caught up">Your account updates and opted-in promotions appear here.</Empty> : inbox.data.notifications.map((notification) => <article className="k-card k-stack" key={notification.id}>
              <div className="k-row-between"><strong>{notification.title}</strong>{!notification.read_at && <Badge tone="accent">New</Badge>}</div>
              <p className="k-notification-body">{notification.body}</p><small className="k-muted">{timeAgo(notification.created_at)}</small>
              <div className="k-row">{notification.link && <a className="k-link" href={notification.link}>View details</a>}{!notification.read_at && <button className="k-link" disabled={busy} onClick={() => run(async () => { await post('/api/me/notifications/read', { id: notification.id }); inbox.reload() })}>Mark read</button>}</div>
            </article>)}
          </section>
        </>}
      </div>
    </Modal>
  </>
}

type CampaignRow = { id: string; title: string; status: string; scheduled_at: string; recipients: number; delivered: number; failed: number; channels: string[] }

export function Campaigns() {
  const { config } = useSession()
  const campaigns = useAsync(() => get<CampaignRow[]>('/api/owner/campaigns'), [])
  const coupons = useAsync(() => get<{ id: string; code: string; active: number }[]>('/api/owner/coupons'), [])
  const [form, setForm] = useState({ title: '', body: '', link: '', couponId: '', scheduledAt: '', audience: 'all', plan: '', age: '', country: '', email: false, inApp: true })
  const [preview, setPreview] = useState<{ audience: number; email: number; inApp: number } | null>(null)
  const { busy, run } = useAction()
  const criteria = {
    ...(form.audience === 'free' ? { onlyFree: true } : form.audience === 'paid' ? { onlyPaid: true } : {}),
    ...(form.plan ? { planIds: [form.plan] } : {}), ...(form.age ? { minAccountAgeDays: Number(form.age) } : {}),
    ...(form.country ? { countries: [form.country.toUpperCase()] } : {}),
  }
  useEffect(() => { setPreview(null) }, [JSON.stringify(criteria)])
  return <div className="k-stack-lg">
    <h1>Promotions & broadcasts</h1>
    <p className="k-muted">Reach opted-in users across eligible accounts. Email also requires verification. A durable queue rechecks consent before delivery; limits are 10 emails/minute and 90/day including transactional sends.</p>
    <form className="k-card k-stack" onSubmit={(event) => {
      event.preventDefault()
      void run(async () => {
        await post('/api/owner/campaigns', { title: form.title, body: form.body, link: form.link || undefined, couponId: form.couponId || undefined,
          scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : undefined, criteria,
          channels: [...(form.email ? ['email'] : []), ...(form.inApp ? ['in_app'] : [])] })
        setForm((current) => ({ ...current, title: '', body: '', link: '', scheduledAt: '' })); campaigns.reload()
      }, 'Campaign queued. Delivery runs automatically.')
    }}>
      <Field label="Headline"><input required maxLength={140} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Field>
      <Field label="Message"><textarea required rows={4} maxLength={5000} value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} /></Field>
      <div className="k-grid-2">
        <Field label="In-app link (optional)" hint="A local path such as /billing"><input value={form.link} onChange={(event) => setForm({ ...form, link: event.target.value })} placeholder="/billing" /></Field>
        <Field label="Subscription discount (optional)"><select value={form.couponId} onChange={(event) => setForm({ ...form, couponId: event.target.value })}><option value="">No attached discount</option>{coupons.data?.filter((coupon) => coupon.active).map((coupon) => <option key={coupon.id} value={coupon.id}>{coupon.code}</option>)}</select></Field>
        <Field label="Audience"><select value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })}><option value="all">All active accounts</option><option value="free">Free tier</option><option value="paid">Paid plans</option></select></Field>
        <Field label="Plan"><select value={form.plan} onChange={(event) => setForm({ ...form, plan: event.target.value })}><option value="">Any plan</option>{config?.plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></Field>
        <Field label="Minimum account age (days)"><input type="number" min={0} step={1} value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} /></Field>
        <Field label="Country code (optional)"><input maxLength={2} placeholder="ZA" value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })} /></Field>
        <Field label="Schedule (your local time)" hint="Leave empty to queue immediately"><input type="datetime-local" value={form.scheduledAt} onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} /></Field>
      </div>
      <div className="k-row k-wrap"><label className="k-row"><input type="checkbox" checked={form.email} onChange={(event) => setForm({ ...form, email: event.target.checked })} />Email</label><label className="k-row"><input type="checkbox" checked={form.inApp} onChange={(event) => setForm({ ...form, inApp: event.target.checked })} />In-app inbox</label></div>
      <div className="k-row k-wrap"><button type="button" className="k-btn k-btn-ghost" disabled={busy} onClick={() => run(async () => setPreview(await post('/api/owner/campaigns/preview', { criteria })))}>Preview audience</button>
        <button className="k-btn k-btn-primary" disabled={busy || (!form.email && !form.inApp) || !preview}>Queue broadcast</button></div>
      {preview && <p className="k-alert">{preview.audience} users match; {preview.email} can receive email and {preview.inApp} have opted into in-app promotions. Preferences are checked again at send time.</p>}
    </form>
    {campaigns.error && <p className="k-alert k-alert-err" role="alert">{campaigns.error.message}</p>}
    <section className="k-card k-stack"><div className="k-row-between"><h3>Delivery history</h3><button className="k-link" onClick={campaigns.reload}>Refresh</button></div>
      <div className="k-table-scroll"><table className="k-table"><thead><tr><th>Campaign</th><th>Status</th><th>Scheduled</th><th>Deliveries</th><th /></tr></thead><tbody>
        {campaigns.data?.map((campaign) => <tr key={campaign.id}><td><strong>{campaign.title}</strong><small className="k-muted"> {campaign.channels.join(', ')}</small></td><td><Badge tone={campaign.failed ? 'err' : campaign.status === 'completed' ? 'ok' : 'neutral'}>{campaign.status}</Badge></td><td>{new Date(campaign.scheduled_at).toLocaleString()}</td><td>{campaign.delivered}/{campaign.recipients}{campaign.failed ? `; ${campaign.failed} failed` : ''}</td><td>{['scheduled', 'running'].includes(campaign.status) && <button className="k-link" disabled={busy} onClick={() => run(async () => { await post(`/api/owner/campaigns/${campaign.id}/cancel`); campaigns.reload() }, 'Campaign cancelled')}>Cancel unsent</button>}</td></tr>)}
      </tbody></table></div>
    </section>
  </div>
}
