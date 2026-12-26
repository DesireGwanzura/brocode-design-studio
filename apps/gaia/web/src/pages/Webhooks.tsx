import { useState } from 'react'
import { Badge, del, Empty, Field, get, Modal, patch, post, Switch, timeAgo, useAction, useAsync, cx } from '@kasi/ui'
import { Link } from '../router.tsx'
import { Panel, Secret, Skeleton, useInterval } from '../lib.tsx'
import type { Delivery, Webhook } from '../types.ts'

const STATUS_TONE = { delivered: 'ok', pending: 'neutral', retrying: 'warn', dead: 'err' } as const

export function WebhooksPage() {
  const hooks = useAsync(() => get<{ webhooks: Webhook[]; events: string[] }>('/api/webhooks'), [])
  const [hookFilter, setHookFilter] = useState('')
  const deliveries = useAsync(() => get<Delivery[]>(hookFilter ? `/api/webhooks/${hookFilter}/deliveries` : '/api/deliveries'), [hookFilter])
  const [creating, setCreating] = useState(false)
  const [secret, setSecret] = useState<{ title: string; secret: string } | null>(null)
  const [open, setOpen] = useState<Delivery | null>(null)
  const { busy, run } = useAction()
  useInterval(() => deliveries.reload(), 5000)
  const reload = () => { hooks.reload(); deliveries.reload() }

  return (
    <div className="k-page">
      <div className="k-page-head">
        <div><h1>Webhooks</h1><p className="k-muted">GAIA POSTs signed JSON to your endpoints with retries and exponential backoff. <Link to="/docs/webhooks">Verify signatures →</Link></p></div>
        <button className="k-btn k-btn-primary" onClick={() => setCreating(true)}>＋ Add endpoint</button>
      </div>

      {hooks.loading && !hooks.data ? <Skeleton rows={2} height={56} /> : !hooks.data?.webhooks.length ? (
        <Empty icon="📮" title="No endpoints yet">Add a URL to get <code>incident.opened</code>, <code>incident.updated</code>, <code>incident.resolved</code> and <code>alert</code> events.</Empty>
      ) : (
        <div className="g-hooks">
          {hooks.data.webhooks.map((h) => (
            <article key={h.id} className={cx('g-hook', !h.enabled && 'is-off', h.consecutiveFailures > 2 && 'is-failing')}>
              <header>
                <div className="g-hook-url"><code>{h.url}</code>{h.description && <span className="k-muted g-small">{h.description}</span>}</div>
                <Switch label={h.enabled ? 'Disable endpoint' : 'Enable endpoint'} checked={h.enabled} onChange={(on) => run(async () => { await patch(`/api/webhooks/${h.id}`, { enabled: on }); hooks.reload() }, on ? 'Endpoint enabled' : 'Endpoint paused')} />
              </header>
              <div className="k-row k-wrap">
                {h.events.map((e) => <Badge key={e}>{e}</Badge>)}
                <span className="g-grow" />
                {h.lastStatus && <Badge tone={STATUS_TONE[h.lastStatus as keyof typeof STATUS_TONE] ?? 'neutral'}>{h.lastStatus}</Badge>}
                <span className="k-muted g-small">{h.lastDeliveryAt ? `last ${timeAgo(h.lastDeliveryAt)}` : 'no deliveries yet'}{h.consecutiveFailures > 0 && ` · ${h.consecutiveFailures} failing`}</span>
              </div>
              <footer>
                <button className="k-btn k-btn-sm k-btn-soft" disabled={busy} onClick={() => run(async () => {
                  const d = await post<Delivery>(`/api/webhooks/${h.id}/test`); reload(); setOpen(d)
                }, 'Test ping sent')}>Send test</button>
                <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => setHookFilter(h.id === hookFilter ? '' : h.id)}>{h.id === hookFilter ? 'All deliveries' : 'Deliveries'}</button>
                <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => confirm('Rotate the signing secret? Update your receiver right away.') && run(async () => {
                  const r = await post<{ secret: string }>(`/api/webhooks/${h.id}/rotate-secret`); setSecret({ title: 'New signing secret', secret: r.secret })
                }, 'Secret rotated')}>Rotate secret</button>
                <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => confirm(`Delete ${h.url}?`) && run(async () => { await del(`/api/webhooks/${h.id}`); if (hookFilter === h.id) setHookFilter(''); reload() }, 'Endpoint deleted')}>Delete</button>
              </footer>
            </article>
          ))}
        </div>
      )}

      <Panel title={hookFilter ? 'Deliveries for this endpoint' : 'Recent deliveries'} actions={<button className="k-btn k-btn-sm k-btn-ghost" onClick={deliveries.reload}>Refresh</button>}>
        {!deliveries.data ? <Skeleton rows={4} /> : !deliveries.data.length ? <p className="k-muted">No deliveries yet. Send a test to see one here.</p> : (
          <div className="g-table-wrap"><table className="k-table g-deliveries">
            <thead><tr><th>Event</th><th>Status</th><th>Response</th><th>Attempts</th><th>Created</th><th /></tr></thead>
            <tbody>
              {deliveries.data.map((d) => (
                <tr key={d.id} onClick={() => setOpen(d)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setOpen(d)}>
                  <td><code>{d.eventType}</code></td>
                  <td><Badge tone={STATUS_TONE[d.status]}>{d.status}</Badge>{d.status === 'retrying' && d.nextAt && <div className="k-muted g-small">next {timeAgo(d.nextAt)}</div>}</td>
                  <td>{d.responseCode ?? '—'}{d.durationMs != null && <span className="k-muted g-small"> · {d.durationMs}ms</span>}{d.lastError && <div className="g-err g-small g-trunc" title={d.lastError}>{d.lastError}</div>}</td>
                  <td>{d.attempts}</td>
                  <td>{timeAgo(d.createdAt)}</td>
                  <td className="g-right">{d.status !== 'delivered' && <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={(e) => { e.stopPropagation(); run(async () => { await post(`/api/deliveries/${d.id}/retry`); reload() }, 'Retried') }}>Retry now</button>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Panel>

      {creating && hooks.data && <CreateHook events={hooks.data.events} onClose={() => setCreating(false)} onCreated={(s) => { setCreating(false); setSecret({ title: 'Endpoint created', secret: s }); reload() }} />}
      {secret && (
        <Modal open onClose={() => setSecret(null)} title={secret.title} footer={<button className="k-btn k-btn-primary" onClick={() => setSecret(null)}>I've stored it</button>}>
          <p className="k-alert k-alert-warn">Copy the signing secret now — it's encrypted at rest and won't be shown again.</p>
          <Secret label="Signing secret" value={secret.secret} secret />
          <p className="k-muted g-small">Verify each request's <code>x-gaia-signature</code> with <code>verifyWebhook(secret, rawBody, header)</code> from <code>@kasi/gaia-sdk</code>.</p>
        </Modal>
      )}
      {open && (
        <Modal open wide onClose={() => setOpen(null)} title={`Delivery · ${open.eventType}`}>
          <div className="k-row k-wrap">
            <Badge tone={STATUS_TONE[open.status]}>{open.status}</Badge>
            <span className="k-muted g-small">{open.attempts} attempt{open.attempts === 1 ? '' : 's'} · response {open.responseCode ?? '—'} · id <code>{open.id}</code></span>
          </div>
          {open.lastError && <p className="g-err g-small">{open.lastError}</p>}
          <pre className="g-json">{JSON.stringify(open.payload, null, 2)}</pre>
        </Modal>
      )}
    </div>
  )
}

function CreateHook({ events, onClose, onCreated }: { events: string[]; onClose: () => void; onCreated: (secret: string) => void }) {
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')
  const [sel, setSel] = useState<string[]>(events)
  const { busy, run } = useAction()
  const submit = () => run(async () => {
    const r = await post<{ secret: string }>('/api/webhooks', { url: url.trim(), description: description.trim() || undefined, events: sel })
    onCreated(r.secret)
  })
  return (
    <Modal open onClose={onClose} title="Add webhook endpoint" footer={<>
      <button className="k-btn k-btn-ghost" onClick={onClose}>Cancel</button>
      <button className="k-btn k-btn-primary" disabled={busy || !url.trim() || !sel.length} onClick={submit}>Add endpoint</button>
    </>}>
      <Field label="Endpoint URL" hint="HTTPS recommended. Private and loopback addresses are blocked in production."><input autoFocus type="url" value={url} maxLength={500} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/hooks/gaia" /></Field>
      <Field label="Description (optional)"><input value={description} maxLength={200} onChange={(e) => setDescription(e.target.value)} placeholder="Pager bridge" /></Field>
      <fieldset className="g-checks">
        <legend className="k-field-label">Events</legend>
        {events.map((e) => (
          <label key={e}><input type="checkbox" checked={sel.includes(e)} onChange={(x) => setSel(x.target.checked ? [...sel, e] : sel.filter((s) => s !== e))} /> <code>{e}</code></label>
        ))}
      </fieldset>
    </Modal>
  )
}
