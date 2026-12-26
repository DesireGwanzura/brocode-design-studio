import { useEffect, useState } from 'react'
import { Badge, del, Empty, Field, get, Modal, post, Switch, timeAgo, useAction, useAsync } from '@kasi/ui'
import { Link, navigate } from '../router.tsx'
import { Code, Panel, Secret, Skeleton } from '../lib.tsx'
import type { Source } from '../types.ts'

type ApiKeyRow = { id: string; name: string; prefix: string; scopes: string | string[]; last_used_at: string | null; revoked_at: string | null; expires_at: string | null; created_at: string }
type Connected = {
  source: Source; apiKey: string; gaiaUrl: string
  webhook: { id: string; url: string; secret: string } | null
  paste: { gaia: { url: string; apiKey: string }; gaiaWebhook: { secret: string } | null }
}

const scopesOf = (s: string | string[]): string[] => {
  if (Array.isArray(s)) return s
  try { return JSON.parse(s) as string[] } catch { return s.split(',') }
}

export function SourcesPage() {
  const sources = useAsync(() => get<Source[]>('/api/sources'), [])
  const keys = useAsync(() => get<ApiKeyRow[]>('/api/keys'), [])
  const [connect, setConnect] = useState(false)
  const [newSource, setNewSource] = useState(false)
  const [shown, setShown] = useState<{ title: string; apiKey: string } | null>(null)
  const { busy, run } = useAction()
  useEffect(() => {
    if (new URLSearchParams(location.search).get('connect')) { setConnect(true); navigate('/sources', { replace: true }) }
  }, [])
  const reload = () => { sources.reload(); keys.reload() }

  return (
    <div className="k-page">
      <div className="k-page-head">
        <div><h1>Sources &amp; keys</h1><p className="k-muted">Each integrating app is a source with its own ingest key. Keys are shown once and stored hashed.</p></div>
        <div className="k-row">
          <button className="k-btn k-btn-ghost" onClick={() => setNewSource(true)}>＋ Source</button>
          <button className="k-btn k-btn-primary" onClick={() => setConnect(true)}>⚡ Connect an app</button>
        </div>
      </div>

      {sources.loading && !sources.data ? <Skeleton rows={3} height={48} /> : !sources.data?.length ? (
        <Empty icon="🔌" title="No sources yet">
          Connect ONE, KasiMarket or any system in one step — you'll get the exact values to paste.
          <span className="g-block"><button className="k-btn k-btn-primary g-mt" onClick={() => setConnect(true)}>Connect your first app</button></span>
        </Empty>
      ) : (
        <div className="g-table-wrap">
          <table className="k-table">
            <thead><tr><th>Source</th><th>Key</th><th>Events</th><th>Last event</th><th /></tr></thead>
            <tbody>
              {sources.data.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong> <Badge tone={s.kind === 'kasi' ? 'accent' : 'neutral'}>{s.kind}</Badge><div className="k-muted g-small">added {timeAgo(s.createdAt)}</div></td>
                  <td>{s.key ? <><code>{s.key.prefix}…</code><div className="k-muted g-small">{s.key.scopes.join(', ')} · {s.key.lastUsedAt ? `used ${timeAgo(s.key.lastUsedAt)}` : 'never used'}</div></> : <Badge tone="warn">no key</Badge>}</td>
                  <td>{s.eventCount.toLocaleString()}</td>
                  <td>{s.lastEventAt ? <span className="k-row"><span className={Date.now() - Date.parse(s.lastEventAt) < 300_000 ? 'g-live is-on' : 'g-live'}><i /></span>{timeAgo(s.lastEventAt)}</span> : <span className="k-muted">waiting…</span>}</td>
                  <td className="g-right">
                    <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => confirm(`Rotate the key for “${s.name}”? The old key stops working immediately.`) && run(async () => {
                      const r = await post<{ apiKey: string }>(`/api/sources/${s.id}/rotate-key`); setShown({ title: `New key for ${s.name}`, apiKey: r.apiKey }); reload()
                    }, 'Key rotated')}>Rotate key</button>
                    <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => confirm(`Delete “${s.name}” and revoke its key? Stored events are kept until retention.`) && run(async () => { await del(`/api/sources/${s.id}`); reload() }, 'Source deleted')}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Panel title="All API keys" actions={<span className="k-muted g-small">Includes keys created in the Owner console</span>}>
        {!keys.data ? <Skeleton rows={2} /> : !keys.data.length ? <p className="k-muted">No keys.</p> : (
          <div className="g-table-wrap"><table className="k-table">
            <thead><tr><th>Name</th><th>Prefix</th><th>Scopes</th><th>Last used</th><th>Status</th><th /></tr></thead>
            <tbody>
              {keys.data.map((k) => (
                <tr key={k.id}>
                  <td>{k.name}</td><td><code>{k.prefix}…</code></td><td className="g-small">{scopesOf(k.scopes).join(', ')}</td>
                  <td>{k.last_used_at ? timeAgo(k.last_used_at) : '—'}</td>
                  <td>{k.revoked_at ? <Badge>revoked</Badge> : k.expires_at && Date.parse(k.expires_at) < Date.now() ? <Badge tone="warn">expired</Badge> : <Badge tone="ok">active</Badge>}</td>
                  <td className="g-right">{!k.revoked_at && <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => confirm(`Revoke “${k.name}”?`) && run(async () => { await del(`/api/keys/${k.id}`); reload() }, 'Key revoked')}>Revoke</button>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Panel>

      {connect && <ConnectWizard onClose={() => { setConnect(false); reload() }} />}
      {newSource && <NewSource onClose={() => setNewSource(false)} onCreated={(name, apiKey) => { setNewSource(false); setShown({ title: `Key for ${name}`, apiKey }); reload() }} />}
      {shown && (
        <Modal open onClose={() => setShown(null)} title={shown.title} footer={<button className="k-btn k-btn-primary" onClick={() => setShown(null)}>I've stored it</button>}>
          <p className="k-alert k-alert-warn">Copy this key now — GAIA only stores a hash and can't show it again.</p>
          <Secret label="API key" value={shown.apiKey} secret />
        </Modal>
      )}
    </div>
  )
}

function NewSource({ onClose, onCreated }: { onClose: () => void; onCreated: (name: string, apiKey: string) => void }) {
  const [name, setName] = useState('')
  const [allowRead, setAllowRead] = useState(false)
  const { busy, run } = useAction()
  const submit = () => run(async () => {
    const r = await post<{ apiKey: string }>('/api/sources', { name: name.trim(), kind: 'custom', allowRead })
    onCreated(name.trim(), r.apiKey)
  })
  return (
    <Modal open onClose={onClose} title="New source" footer={<>
      <button className="k-btn k-btn-ghost" onClick={onClose}>Cancel</button>
      <button className="k-btn k-btn-primary" disabled={busy || !name.trim()} onClick={submit}>Create source</button>
    </>}>
      <Field label="Name"><input autoFocus value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="e.g. Billing service" /></Field>
      <div className="k-row"><Switch label="Allow reading incidents" checked={allowRead} onChange={setAllowRead} /><span>Also grant <code>incidents:read</code></span></div>
    </Modal>
  )
}

function ConnectWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<1 | 2>(1)
  const [kind, setKind] = useState<'kasi' | 'custom'>('kasi')
  const [appName, setAppName] = useState('')
  const [appUrl, setAppUrl] = useState('')
  const [res, setRes] = useState<Connected | null>(null)
  const { busy, run } = useAction()
  const submit = () => run(async () => {
    setRes(await post<Connected>('/api/connect', { appName: appName.trim(), kind, appUrl: appUrl.trim() }))
    setStep(2)
  }, 'App connected')

  return (
    <Modal open onClose={onClose} wide title={step === 1 ? 'Connect an app' : `${res?.source.name} is connected`} footer={step === 1 ? <>
      <button className="k-btn k-btn-ghost" onClick={onClose}>Cancel</button>
      <button className="k-btn k-btn-primary" disabled={busy || !appName.trim()} onClick={submit}>Create source &amp; keys</button>
    </> : <button className="k-btn k-btn-primary" onClick={onClose}>Done</button>}>
      {step === 1 ? (
        <div className="k-stack">
          <div className="g-typepick g-typepick-2" role="radiogroup" aria-label="App kind">
            <button type="button" role="radio" aria-checked={kind === 'kasi'} className={kind === 'kasi' ? 'is-active' : ''} onClick={() => setKind('kasi')}>
              <span>🧩</span><b>Kasi app</b><em>ONE, KasiMarket — built-in bridge, no code</em>
            </button>
            <button type="button" role="radio" aria-checked={kind === 'custom'} className={kind === 'custom' ? 'is-active' : ''} onClick={() => setKind('custom')}>
              <span>🛠️</span><b>Any system</b><em>Use the SDK or plain HTTP</em>
            </button>
          </div>
          <Field label="App name"><input autoFocus value={appName} maxLength={80} onChange={(e) => setAppName(e.target.value)} placeholder={kind === 'kasi' ? 'KasiMarket prod' : 'Billing service'} /></Field>
          <Field label={kind === 'kasi' ? 'App URL (optional)' : 'Webhook URL (optional)'} hint={kind === 'kasi'
            ? 'e.g. https://market.example.com — GAIA will send signed incident webhooks to /api/gaia/webhook.'
            : 'Where GAIA should POST signed incident events. Leave empty to skip.'}>
            <input type="url" value={appUrl} maxLength={500} onChange={(e) => setAppUrl(e.target.value)} placeholder="https://" />
          </Field>
        </div>
      ) : res && (
        <div className="k-stack">
          <p className="k-alert k-alert-warn">These secrets are shown once. Paste them now.</p>
          {kind === 'kasi' ? <>
            <ol className="g-ol">
              <li>Open <b>{res.source.name}</b> → <b>Owner console</b> → <b>Integrations</b> → <b>GAIA</b>.</li>
              <li>Paste the URL and API key below, then save. Events start flowing within seconds.</li>
              {res.paste.gaiaWebhook && <li>In the <b>GAIA webhook</b> integration, paste the signing secret so the app can verify incident callbacks.</li>}
            </ol>
            <div className="g-paste">
              <h4>Integration: GAIA</h4>
              <Secret label="GAIA URL" value={res.paste.gaia.url} />
              <Secret label="API key" value={res.paste.gaia.apiKey} secret />
            </div>
            {res.paste.gaiaWebhook && <div className="g-paste">
              <h4>Integration: GAIA webhook</h4>
              <Secret label="Signing secret" value={res.paste.gaiaWebhook.secret} secret />
              <p className="k-muted g-small">Delivers to <code>{res.webhook?.url}</code></p>
            </div>}
          </> : <>
            <Secret label="GAIA URL" value={res.gaiaUrl} />
            <Secret label="API key" value={res.apiKey} secret />
            {res.webhook && <Secret label="Webhook signing secret" value={res.webhook.secret} secret />}
            <Code lang="ts" title="Send events with the SDK">{`import { createGaia } from '@kasi/gaia-sdk'

const gaia = createGaia({
  url: process.env.GAIA_URL,       // ${res.gaiaUrl}
  apiKey: process.env.GAIA_API_KEY,
  source: ${JSON.stringify(res.source.name)},
})

gaia.track('order.failed', 'order_123', { data: { reason: 'card_declined' } })
gaia.metric('api.latency_ms', 182, '/checkout')`}</Code>
          </>}
          <p className="k-muted g-small">Next: <Link to="/rules" onClick={onClose}>tune your rules</Link> or read the <Link to="/docs/quickstart" onClick={onClose}>quickstart</Link>.</p>
        </div>
      )}
    </Modal>
  )
}
