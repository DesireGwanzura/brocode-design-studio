import type { ReactNode } from 'react'
import { useSession } from '@kasi/ui'
import { Link, usePath } from '../router.tsx'
import { Code } from '../lib.tsx'

const origin = () => (typeof location !== 'undefined' ? location.origin : 'https://gaia.example.co.za')

type Section = { id: string; title: string; body: () => ReactNode }

const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <div className="g-table-wrap"><table className="k-table"><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
)

const SECTIONS: Section[] = [
  {
    id: 'overview', title: 'Overview', body: () => <>
      <p className="g-lead">GAIA is an operational-intelligence <strong>engine</strong>. Your apps send it events and metrics; GAIA evaluates rules, raises alerts, groups them into incidents with evidence, and notifies your systems through signed webhooks. Once connected it runs in the background — the console is there when you need it.</p>
      <div className="g-flow" aria-label="Data flow">
        <span>Your app</span><i>→ events →</i><span>GAIA ingest</span><i>→</i><span>Rules engine</span><i>→</i><span>Incidents</span><i>→ signed webhooks →</i><span>Your app / team</span>
      </div>
      <h3>Concepts</h3>
      <Table head={['Concept', 'What it is']} rows={[
        [<b>Source</b>, 'A connected app or system (e.g. “KasiMarket prod”). Each source has its own ingest API key.'],
        [<b>Event</b>, 'Something that happened: a type, a subject (who/what), a timestamp and optional metric value, location and data.'],
        [<b>Metric</b>, 'Numeric events are rolled up into per-minute buckets. Every event type is also counted as metric event:<type>.'],
        [<b>Rule</b>, 'A condition GAIA evaluates continuously: threshold, rate, z-score anomaly, stale heartbeat or match.'],
        [<b>Alert</b>, 'A single rule firing for a subject.'],
        [<b>Incident</b>, 'Alerts for the same rule + subject within 4 hours, grouped with a timeline, evidence and a summary.'],
        [<b>Webhook</b>, 'An HTTPS endpoint GAIA notifies with HMAC-signed payloads, retried with exponential backoff.'],
      ]} />
    </>,
  },
  {
    id: 'quickstart', title: 'Quickstart', body: () => <>
      <p className="g-lead">Three steps, about five minutes.</p>
      <ol className="g-ol">
        <li><h3>Create a source</h3><p>Console → <b>Sources &amp; keys</b> → <b>Connect an app</b>. Give it a name and (optionally) your app's public URL. GAIA returns an ingest API key — it is shown <b>once</b>.</p></li>
        <li><h3>Send events</h3><p><b>Kasi apps</b> (ONE, KasiMarket): open your app's Owner console → Integrations → <b>GAIA</b> and paste the URL and API key. Done — the built-in bridge queues and forwards events.</p>
          <p><b>Anything else</b>: use the SDK or plain HTTP.</p>
          <Code title="Node / browser — @kasi/gaia-sdk">{`import { createGaia } from '@kasi/gaia-sdk'

const gaia = createGaia({ url: '${origin()}', apiKey: process.env.GAIA_API_KEY!, source: 'my-app' })
gaia.track('order.failed', 'ord_123', { data: { reason: 'card_declined' } })
gaia.metric('api.latency_ms', 412, '/checkout')
await gaia.flush() // optional: batches flush automatically`}</Code></li>
        <li><h3>Add a webhook</h3><p>Console → <b>Webhooks</b> → add your endpoint (or let the connect wizard add <code>&lt;your app&gt;/api/gaia/webhook</code>). Copy the signing secret into your app — for Kasi apps that's Integrations → <b>gaiaWebhook</b>. Press <b>Send test</b> to confirm.</p></li>
      </ol>
      <p>Then install a few <Link to="/rules">rule templates</Link> — Driver SOS, Order failure spike, Payment webhook silent — and GAIA starts watching.</p>
    </>,
  },
  {
    id: 'authentication', title: 'Authentication', body: () => <>
      <p>The ingest API uses <b>API keys</b>. Send them as a bearer token (or an <code>x-api-key</code> header). Keys are stored as SHA-256 hashes; GAIA can never show a key again after creation.</p>
      <Code title="Header">{'Authorization: Bearer gaia_XXXXXXXXXXXXXXXXXXXXXXXX'}</Code>
      <h3>Scopes</h3>
      <Table head={['Scope', 'Allows']} rows={[
        [<code>events:write</code>, 'POST /api/v1/events'],
        [<code>incidents:read</code>, 'GET /api/v1/incidents'],
        [<code>*</code>, 'Everything (owner-console keys only — avoid in apps)'],
      ]} />
      <p>Missing or invalid keys return <code>401</code>. A valid key without the needed scope returns <code>403 insufficient_scope</code>. Keys created by the platform owner in the Owner console (API keys tab) work too, as long as they are bound to a workspace and carry the scope.</p>
      <h3>Rotation</h3>
      <p>Sources &amp; keys → <b>Rotate key</b> issues a new key and revokes the old one immediately. To rotate without downtime, create a second source, roll the new key out, then delete the old source.</p>
    </>,
  },
  {
    id: 'ingestion', title: 'Ingestion API', body: () => <>
      <p><code>POST /api/v1/events</code> accepts up to <b>500 events</b> per request and responds <code>202</code> with <code>{'{ accepted, duplicates }'}</code>.</p>
      <Table head={['Field', 'Type', 'Notes']} rows={[
        [<code>id</code>, 'string ≤ 100', 'Required. Your unique id (letters, digits, _ . : - /) — duplicates are ignored.'],
        [<code>type</code>, 'string ≤ 100', 'e.g. order.created, driver.sos, api.request (same charset as id)'],
        [<code>source</code>, 'string ≤ 100', 'Logical source / service name'],
        [<code>subject</code>, 'string ≤ 200', 'Who or what: order id, driver id, endpoint, merchant…'],
        [<code>at</code>, 'ISO-8601', 'When it happened, with Z or an offset, e.g. 2025-06-01T10:00:00Z'],
        [<code>metric</code>, 'string ≤ 120?', 'Metric name for numeric samples, e.g. api.latency_ms'],
        [<code>value</code>, 'number?', 'Metric value'],
        [<code>location</code>, '{lat,lng}?', 'Optional coordinates — shown in incident evidence'],
        [<code>data</code>, 'object?', 'Free-form attributes (≤ 8 KB). Matchable as data.<field>'],
      ]} />
      <Code title="curl">{`curl -X POST ${origin()}/api/v1/events \\
  -H "Authorization: Bearer $GAIA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: batch-2025-06-01-0001" \\
  -d '{"events":[
    {"id":"evt_9f1","type":"api.request","source":"checkout","subject":"/checkout",
     "at":"2025-06-01T10:00:00Z","metric":"api.latency_ms","value":412},
    {"id":"evt_9f2","type":"driver.sos","source":"one","subject":"driver_17",
     "at":"2025-06-01T10:00:02Z","location":{"lat":-26.2485,"lng":27.854},
     "data":{"reason":"panic_button"}}
  ]}'`}</Code>
      <h3>Idempotency</h3>
      <p>Every event id is deduplicated per workspace, so retries are always safe. Additionally, an <code>Idempotency-Key</code> header replays the original response for an identical body within 24 hours (response header <code>idempotent-replayed: true</code>).</p>
      <h3>Limits &amp; errors</h3>
      <Table head={['Status', 'Meaning']} rows={[
        ['202', 'Accepted'], ['400 validation', 'Body failed validation — message lists the fields'], ['401', 'Missing / invalid / revoked key'],
        ['402 limit_reached', 'Monthly event quota for your plan is used up (Sandbox 5,000 · Team 500k · Scale 10M)'],
        ['402 blocked', 'Workspace blocked for non-payment'], ['403', 'Key lacks scope'], ['429', 'More than 600 requests/min for this key — back off and retry'],
      ]} />
      <p>Other endpoints: <code>GET /api/v1/health</code> (no auth) and <code>GET /api/v1/incidents?status=active|open|acknowledged|resolved</code> (scope <code>incidents:read</code>).</p>
    </>,
  },
  {
    id: 'rules', title: 'Rules', body: () => <>
      <p>Rules run every 15 seconds (match rules run instantly on ingest). Each rule has a severity (<code>info</code>, <code>warn</code>, <code>critical</code>), a cooldown, and optional <b>auto-resolve</b> when the condition clears. Use the builder's <b>preview</b> to see how often a rule would have fired over the last 24 hours before saving.</p>
      <p>Metric names: any numeric <code>metric</code> you send, or <code>event:&lt;type&gt;</code> to count events of a type.</p>
      <h3>threshold</h3><p>An aggregate over a sliding window crosses a limit. Optionally per subject (one alert per endpoint, merchant…).</p>
      <Code lang="json">{`{ "name": "Slow API", "type": "threshold", "severity": "warn",
  "config": { "metric": "api.latency_ms", "agg": "avg", "op": "gt", "value": 800, "windowMin": 5, "perSubject": true } }`}</Code>
      <h3>rate</h3><p>Rate of change: the current window vs the previous window, in percent.</p>
      <Code lang="json">{`{ "name": "Payment failures rising", "type": "rate",
  "config": { "metric": "event:payment.failed", "agg": "count", "windowMin": 15, "direction": "up", "pct": 100, "minBaseline": 3 } }`}</Code>
      <h3>zscore <span className="k-badge k-badge-accent">Scale</span></h3><p>Anomaly detection: how many standard deviations the current window is from a rolling baseline of previous windows.</p>
      <Code lang="json">{`{ "name": "Unusual signup surge", "type": "zscore",
  "config": { "metric": "event:user.signup", "agg": "count", "windowMin": 10, "baselineWindows": 36, "z": 3, "direction": "up" } }`}</Code>
      <h3>stale</h3><p>Heartbeat: fires when no events/samples arrive for N minutes.</p>
      <Code lang="json">{`{ "name": "Payment webhook silent", "type": "stale", "config": { "metric": "event:payment.webhook", "minutes": 30 } }`}</Code>
      <h3>match</h3><p>Fires on individual events by type pattern (<code>*</code> wildcards) and conditions on <code>type</code>, <code>subject</code>, <code>source</code>, <code>metric</code>, <code>value</code> or <code>data.&lt;field&gt;</code> with ops <code>eq neq gt gte lt lte contains exists</code>.</p>
      <Code lang="json">{`{ "name": "Large refund", "type": "match", "severity": "warn",
  "config": { "eventType": "refund.*", "conditions": [{ "field": "data.amount", "op": "gt", "value": 5000 }] } }`}</Code>
    </>,
  },
  {
    id: 'webhooks', title: 'Incidents & webhooks', body: () => <>
      <p>Alerts for the same rule and subject within 4 hours join the same open incident (severity escalates if needed). Incidents move <code>open → acknowledged → resolved</code> and keep a timeline of alerts, notes, assignments and status changes, plus evidence: sample events and a 60-minute metric snapshot. A summary is generated from a template, or by your configured OpenAI-compatible model when the owner adds the <code>openai</code> integration.</p>
      <h3>Events</h3>
      <Table head={['Type', 'When']} rows={[
        [<code>incident.opened</code>, 'A new incident was opened'], [<code>incident.updated</code>, 'Acknowledged, reopened, assigned or noted'],
        [<code>incident.resolved</code>, 'Resolved by a person or auto-resolved'], [<code>alert</code>, 'Every rule firing (also for existing incidents)'],
        [<code>ping</code>, '“Send test” from the console'],
      ]} />
      <Code title="Payload">{`POST /your/webhook
x-gaia-event: incident.opened
x-gaia-delivery: dlv_…
x-gaia-signature: t=1717236000,v1=5f2c…

{ "id": "whe_…", "type": "incident.opened", "at": "2025-06-01T10:00:03.120Z",
  "data": { "incident": { "id": "inc_…", "number": 42, "title": "Driver SOS · driver_17",
            "status": "open", "severity": "critical", "summary": "…", "url": "${origin()}/incidents/inc_…" },
            "alert": { "id": "alr_…", "message": "…", "value": null } } }`}</Code>
      <h3>Verifying signatures</h3>
      <p>The signature is <code>t=&lt;unix seconds&gt;,v1=&lt;hex HMAC-SHA256 of "t.rawBody"&gt;</code> using your webhook secret. Always verify against the <b>raw</b> request body and reject timestamps older than 5 minutes.</p>
      <Code title="Node — Express">{`import express from 'express'
import { parseWebhook } from '@kasi/gaia-sdk'

const app = express()
app.post('/gaia/webhook', express.text({ type: '*/*' }), async (req, res) => {
  try {
    const evt = await parseWebhook(process.env.GAIA_WEBHOOK_SECRET!, req.body, req.get('x-gaia-signature'))
    if (evt.type === 'incident.opened') notifyOnCall(evt.data.incident)
    res.sendStatus(200)
  } catch {
    res.sendStatus(401)
  }
})`}</Code>
      <h3>Delivery</h3>
      <p>Respond with 2xx within 10 seconds. Otherwise GAIA retries with exponential backoff (30s, 1m, 2m … up to 6h) for 8 attempts, then marks the delivery <b>dead</b>. Redirects are not followed. Every attempt is visible in the delivery log, where you can retry manually. Handle duplicates using the payload <code>id</code>.</p>
    </>,
  },
  {
    id: 'sdk', title: 'SDK reference', body: () => <>
      <p><code>@kasi/gaia-sdk</code> has zero dependencies and runs on Node 18+, Deno, Bun, edge runtimes and modern browsers.</p>
      <Code lang="ts">{`createGaia({
  url: string,               // GAIA base URL
  apiKey: string,            // source key (events:write)
  source: string,            // default source name on events
  batchSize?: number,        // default 100, max 500
  flushIntervalMs?: number,  // default 2000
  maxRetries?: number,       // default 4 (408/429/5xx/network)
  maxQueue?: number,         // default 10000 — oldest dropped beyond this
  fetch?: typeof fetch,      // custom fetch
  onError?: (err, droppedEvents) => void,
}) → {
  track(type, subject, { metric?, value?, location?, data?, at?, id? }): string   // returns the event id
  metric(name, value, subject?, opts?): string
  flush(): Promise<{ sent: number; duplicates: number }>
  close(): Promise<void>      // flushes and stops the timer
  readonly pending: number    // events still buffered
}

verifyWebhook(secret, rawBody, signatureHeader, toleranceSec = 300): Promise<boolean>
parseWebhook(secret, rawBody, signatureHeader, toleranceSec = 300): Promise<GaiaWebhook>  // throws GaiaError
signWebhook(secret, rawBody, ts?): Promise<string>  // for tests`}</Code>
      <p>Events get unique ids at <code>track()</code> time, so retries never double count. Batches that fail with a non-retryable 4xx are dropped and reported to <code>onError</code>.</p>
    </>,
  },
  {
    id: 'kasi-apps', title: 'Kasi apps integration', body: () => <>
      <p>ONE and KasiMarket ship with a built-in GAIA bridge: events are queued durably in the app's database, flushed every 5 seconds in batches with backoff, and GAIA's webhooks are verified at <code>/api/gaia/webhook</code>.</p>
      <ol className="g-ol">
        <li>In GAIA: Sources &amp; keys → <b>Connect an app</b> → choose “Kasi app”, enter the app's public URL.</li>
        <li>In the app: Owner console → Integrations → <b>GAIA</b>: paste <b>URL</b> into the config and the <b>API key</b> as the secret.</li>
        <li>Same screen → <b>gaiaWebhook</b>: paste the webhook <b>secret</b>.</li>
        <li>Owner console → GAIA tab: the queue drains and “configured” turns green. In GAIA, send a test webhook.</li>
      </ol>
      <Code title="Values the wizard gives you">{`gaia         → config.url = ${origin()}   secret = gaia_…
gaiaWebhook  → secret = whsec_…`}</Code>
    </>,
  },
  {
    id: 'security', title: 'Security', body: () => <>
      <ul className="g-ul">
        <li><b>Tenant isolation</b> — every query is scoped to your workspace; keys are bound to one workspace; realtime topics are only delivered to its members.</li>
        <li><b>Keys</b> — API keys are random 192-bit tokens stored as SHA-256 hashes, scoped, revocable, rate-limited (600 req/min) and shown once.</li>
        <li><b>Secrets at rest</b> — webhook secrets and provider credentials are encrypted with AES-256-GCM.</li>
        <li><b>Signed webhooks</b> — HMAC-SHA256 with timestamp; verify in constant time and reject replays older than 5 minutes.</li>
        <li><b>SSRF guard</b> — in production, webhook targets must be HTTPS public hosts. Private, loopback, link-local and metadata addresses are rejected at save time and re-checked on every delivery; redirects are never followed.</li>
        <li><b>Sessions</b> — HttpOnly SameSite cookies, CSRF header checks, optional TOTP MFA, account lockout.</li>
        <li><b>Audit</b> — every change is written to a hash-chained, tamper-evident audit log. Scale plans can export it.</li>
        <li><b>Roles</b> — operators and workspace admins can change rules, sources and webhooks; analysts are read-only.</li>
        <li><b>Retention</b> — raw events and their per-minute rollups are kept 7 / 30 / 90 days (Sandbox / Team / Scale), then pruned hourly.</li>
      </ul>
      <p>Found a vulnerability? Email the platform owner — please don't open a public issue.</p>
    </>,
  },
]

export function Docs() {
  const path = usePath()
  const { me } = useSession()
  const id = path.split('/')[2] ?? 'overview'
  const section = SECTIONS.find((s) => s.id === id) ?? SECTIONS[0]
  const idx = SECTIONS.indexOf(section)
  return (
    <div className="g-docs">
      <nav className="g-docs-nav" aria-label="Documentation">
        <strong>Documentation</strong>
        {SECTIONS.map((s) => <Link key={s.id} to={s.id === 'overview' ? '/docs' : `/docs/${s.id}`} className={s === section ? 'is-active' : ''}>{s.title}</Link>)}
        {!me && <Link to="/login" className="k-btn k-btn-primary k-btn-sm">Get an API key</Link>}
      </nav>
      <article className="g-docs-body">
        <span className="g-eyebrow">Docs</span>
        <h1>{section.title}</h1>
        {section.body()}
        <footer className="g-docs-pager">
          {idx > 0 ? <Link to={`/docs/${SECTIONS[idx - 1].id}`}>← {SECTIONS[idx - 1].title}</Link> : <span />}
          {idx < SECTIONS.length - 1 && <Link to={`/docs/${SECTIONS[idx + 1].id}`}>{SECTIONS[idx + 1].title} →</Link>}
        </footer>
      </article>
    </div>
  )
}
