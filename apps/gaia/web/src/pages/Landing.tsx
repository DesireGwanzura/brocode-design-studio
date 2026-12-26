import { useEffect, useState } from 'react'
import { PlanGrid, useSession } from '@kasi/ui'
import { Link, navigate } from '../router.tsx'
import { PublicNav } from '../App.tsx'
import { Code, Logo } from '../lib.tsx'
import { Icon3D, type Icon3DName } from '../Icons3D.tsx'

const FEED = [
  { sev: 'critical', text: 'Driver SOS · driver_17 — panic button near Soweto', src: 'ONE' },
  { sev: 'warn', text: 'Order failures 8 in 5m at kota-king (limit > 5)', src: 'KasiMarket' },
  { sev: 'info', text: 'Payment webhooks resumed after 34m of silence', src: 'Paystack' },
  { sev: 'warn', text: 'Signups 4.1σ above baseline — campaign or bots?', src: 'ONE' },
  { sev: 'critical', text: 'p95 latency on /checkout 2.4s (limit 800ms)', src: 'KasiMarket' },
]

function LiveDemo() {
  const [n, setN] = useState(0)
  const [bars, setBars] = useState(() => Array.from({ length: 36 }, (_, i) => 30 + Math.sin(i / 3) * 18 + Math.random() * 18))
  useEffect(() => {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      setN((x) => x + 1)
      setBars((b) => [...b.slice(1), 30 + Math.sin(Date.now() / 900) * 18 + Math.random() * 22])
    }, 1400)
    return () => clearInterval(t)
  }, [])
  const items = Array.from({ length: 3 }, (_, i) => FEED[(n + i) % FEED.length])
  return (
    <div className="g-demo" aria-hidden="true">
      <div className="g-demo-head"><span className="g-live is-on"><i />Live</span><span>events/min</span><strong>{Math.round(bars.at(-1)! * 7)}</strong></div>
      <div className="g-demo-bars">{bars.map((b, i) => <span key={i} style={{ height: `${b}%` }} className={b > 62 ? 'is-hot' : ''} />)}</div>
      <ul className="g-demo-feed">
        {items.map((f, i) => <li key={`${n}-${i}`} className={`sev-${f.sev}`}><b>{f.sev}</b><span>{f.text}</span><em>{f.src}</em></li>)}
      </ul>
    </div>
  )
}

const STEPS = [
  { n: '01', title: 'Connect a source', text: 'Create a source in the console. You get an ingest API key scoped to events:write — shown once, stored hashed.' },
  { n: '02', title: 'Paste & forget', text: 'Kasi apps: paste the key into Owner console → Integrations → GAIA. Anything else: three lines of the SDK or plain HTTP.' },
  { n: '03', title: 'GAIA runs in the background', text: 'Rules evaluate every 15s, match rules fire instantly, incidents open with evidence and signed webhooks reach your app.' },
]

const FEATURES = [
  { icon: 'fxengine' as Icon3DName, title: 'Thresholds & rates', text: 'avg / sum / count / min / max over sliding windows, per subject, plus rate-of-change.' },
  { icon: 'brain' as Icon3DName, title: 'Anomaly detection', text: 'z-score against a rolling baseline catches surges you never wrote a rule for.' },
  { icon: 'gaia' as Icon3DName, title: 'Heartbeats', text: '“No payment webhook for 30 minutes” is often the first sign of trouble.' },
  { icon: 'applyos' as Icon3DName, title: 'Pattern matches', text: 'driver.sos, data.amount > 5000, subject contains "vip" — fire on the event itself.' },
  { icon: 'docs' as Icon3DName, title: 'Evidence & summaries', text: 'Every incident carries sample events, a metric snapshot and a plain-language summary.' },
  { icon: 'webhooks' as Icon3DName, title: 'Signed webhooks', text: 'HMAC-SHA256 signatures, timestamps, retries with backoff and a delivery log.' },
  { icon: 'chat' as Icon3DName, title: 'War rooms', text: 'One click opens an incident chat and calls your teammates in the browser.' },
  { icon: 'drive' as Icon3DName, title: 'Secure by default', text: 'Tenant isolation, hashed keys, encrypted secrets, SSRF guard and a tamper-evident audit log.' },
]

export function Landing() {
  const { config } = useSession()
  const [interval, setBillingInterval] = useState<'monthly' | 'annual'>('monthly')
  useEffect(() => {
    const target = location.pathname === '/pricing' ? 'pricing' : location.hash.slice(1)
    if (!target) return
    const t = setTimeout(() => document.getElementById(target)?.scrollIntoView?.(), 50)
    return () => clearTimeout(t)
  }, [config])
  return (
    <div className="g-public g-landing">
      <PublicNav />
      <section className="g-hero">
        <div className="g-hero-copy">
          <span className="g-eyebrow"><Logo size={16} /> Operational intelligence engine</span>
          <h1>Plug in once.<br /><span className="g-grad">GAIA watches everything.</span></h1>
          <p>Your apps stream events. GAIA evaluates rules, spots anomalies, opens incidents with evidence and tells your systems — via signed webhooks — the moment something goes wrong. Then it gets out of the way.</p>
          <div className="k-row g-hero-cta">
            <Link className="k-btn k-btn-primary" to="/login">Start free — no card</Link>
            <Link className="k-btn k-btn-soft" to="/docs/quickstart">Read the quickstart →</Link>
          </div>
          <ul className="g-hero-points"><li>✓ 5,000 events/month free</li><li>✓ Works with ONE &amp; KasiMarket out of the box</li><li>✓ Priced in rand</li></ul>
        </div>
        <LiveDemo />
      </section>

      <section id="how" className="g-section">
        <h2>Plug in, then it runs in the background</h2>
        <p className="g-lead">GAIA is an engine, not another dashboard you have to stare at. Connect it, choose what matters, and get on with building.</p>
        <div className="g-steps">{STEPS.map((s) => <article key={s.n} className="g-step"><span>{s.n}</span><h3>{s.title}</h3><p>{s.text}</p></article>)}</div>
        <div className="g-split">
          <Code title="Send events from any Node app">{`import { createGaia } from '@kasi/gaia-sdk'

const gaia = createGaia({ url: 'https://gaia.example.co.za', apiKey: process.env.GAIA_KEY!, source: 'checkout' })

gaia.track('order.failed', order.id, { data: { reason: 'card_declined', merchant: 'kota-king' } })
gaia.metric('api.latency_ms', 412, '/checkout')`}</Code>
          <Code title="…or plain HTTP">{`curl -X POST https://gaia.example.co.za/api/v1/events \\
  -H "Authorization: Bearer gaia_…" -H "Content-Type: application/json" \\
  -d '{"events":[{"id":"evt_1","type":"driver.sos","source":"one",
       "subject":"driver_17","at":"2025-06-01T10:00:00Z"}]}'`}</Code>
        </div>
      </section>

      <section className="g-section">
        <h2>Everything an on-call team needs</h2>
        <div className="g-features">{FEATURES.map((f) => <article key={f.title} className="g-feature"><Icon3D name={f.icon} size="md" /><h3>{f.title}</h3><p>{f.text}</p></article>)}</div>
      </section>

      <section id="pricing" className="g-section">
        <h2>Simple pricing in rand</h2>
        <p className="g-lead">Start in the sandbox. Upgrade when GAIA is paging your team.</p>
        <div className="k-seg g-interval" role="group" aria-label="Billing interval">
          <button className={interval === 'monthly' ? 'is-active' : ''} onClick={() => setBillingInterval('monthly')}>Monthly</button>
          <button className={interval === 'annual' ? 'is-active' : ''} onClick={() => setBillingInterval('annual')}>Annual · 2 months free</button>
        </div>
        {config?.plans?.length ? <PlanGrid plans={config.plans} interval={interval} onPick={() => navigate('/login')} /> : <p className="k-muted">Loading plans…</p>}
      </section>

      <section className="g-section g-cta">
        <h2>Your apps already know when something's wrong.</h2>
        <p>GAIA makes sure your team does too.</p>
        <Link className="k-btn k-btn-primary" to="/login">Create your workspace</Link>
      </section>
      <footer className="g-foot"><Logo size={18} /> GAIA · Operational intelligence engine · <Link to="/docs/security">Security</Link> · <Link to="/docs">Docs</Link></footer>
    </div>
  )
}
