import { Badge, get, post, timeAgo, useAction, useAsync } from '@kasi/ui'
import { compact, duration, Panel, Skeleton, useInterval } from '../lib.tsx'
import type { EngineHealth as Health } from '../types.ts'

const JOBS: Record<string, string> = {
  'gaia-evaluator': 'Evaluates threshold, rate, anomaly and heartbeat rules',
  'gaia-deliveries': 'Sends due webhook deliveries with backoff',
  'gaia-retention': 'Prunes events and rollups past retention',
}

export function EngineHealth() {
  const h = useAsync(() => get<Health>('/api/owner/engine'), [])
  const { busy, run } = useAction()
  useInterval(() => h.reload(), 5000)
  if (!h.data) return <Skeleton rows={6} />
  const d = h.data
  const lag = d.evaluator.lagSec
  const lagTone = lag == null ? 'neutral' : lag > 60 ? 'err' : lag > 30 ? 'warn' : 'ok'
  const failTone = d.deliveries.failureRate > 0.2 ? 'err' : d.deliveries.failureRate > 0.05 ? 'warn' : 'ok'

  return (
    <div className="g-engine">
      <div className="g-stats">
        <div className="k-card g-hstat"><span>Evaluator lag</span><b>{lag == null ? '—' : duration(lag)}</b><Badge tone={lagTone}>{lag == null ? 'not run yet' : lag > 60 ? 'behind' : 'healthy'}</Badge>
          <em>{d.evaluator.rules} rules in {d.evaluator.durationMs}ms{d.evaluator.errors ? ` · ${d.evaluator.errors} errors` : ''}</em></div>
        <div className="k-card g-hstat"><span>Ingest (5m avg)</span><b>{compact(d.ingest.perMin5)}/min</b><Badge tone="accent">{compact(d.ingest.events)} since boot</Badge>
          <em>{d.ingest.batches.toLocaleString()} batches since {timeAgo(d.ingest.since)}</em></div>
        <div className="k-card g-hstat"><span>Delivery queue</span><b>{d.deliveries.queueDepth}</b><Badge tone={d.deliveries.queueDepth > 100 ? 'warn' : 'ok'}>{d.deliveries.retrying} retrying</Badge>
          <em>{d.deliveries.delivered24h} delivered · {d.deliveries.dead24h} dead (24h)</em></div>
        <div className="k-card g-hstat"><span>Delivery failure rate</span><b>{(d.deliveries.failureRate * 100).toFixed(1)}%</b><Badge tone={failTone}>{d.deliveries.failuresSinceBoot}/{d.deliveries.attemptsSinceBoot} attempts failed</Badge>
          <em>last run {d.deliveries.lastRunAt ? timeAgo(d.deliveries.lastRunAt) : 'never'}</em></div>
      </div>
      {d.evaluator.lastError && <p className="k-alert k-alert-err">Last evaluator error: {d.evaluator.lastError}</p>}

      <div className="g-grid-main">
        <Panel title="Background jobs">
          <div className="g-table-wrap"><table className="k-table">
            <thead><tr><th>Job</th><th>Every</th><th>Last run</th><th>Status</th><th /></tr></thead>
            <tbody>
              {d.jobs.map((j) => (
                <tr key={j.name}>
                  <td><code>{j.name}</code><div className="k-muted g-small">{JOBS[j.name] ?? ''}</div></td>
                  <td>{duration(j.everyMs / 1000)}</td>
                  <td>{j.lastRun ? timeAgo(j.lastRun) : '—'}</td>
                  <td>{j.lastError ? <Badge tone="err">{j.lastError.slice(0, 60)}</Badge> : <Badge tone="ok">ok</Badge>}</td>
                  <td className="g-right"><button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => run(async () => { await post(`/api/owner/engine/jobs/${j.name}`); h.reload() }, `${j.name} ran`)}>Run now</button></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </Panel>
        <Panel title="Totals">
          <dl className="g-dl">
            <dt>Events stored</dt><dd>{d.totals.events.toLocaleString()}</dd>
            <dt>Incidents</dt><dd>{d.totals.incidents.toLocaleString()} <span className="k-muted">({d.totals.open} open)</span></dd>
            <dt>Rules</dt><dd>{d.totals.rules}</dd>
            <dt>Sources</dt><dd>{d.totals.sources}</dd>
          </dl>
        </Panel>
      </div>

      <Panel title="Top tenants by events (24h)">
        {!d.topAccounts.length ? <p className="k-muted">No ingest yet.</p> : (
          <ul className="g-toplist">
            {d.topAccounts.map((a) => {
              const max = d.topAccounts[0].events || 1
              return <li key={a.accountId}><span>{a.name}</span><span className="g-meter"><i style={{ width: `${(a.events / max) * 100}%` }} /></span><b>{compact(a.events)}</b></li>
            })}
          </ul>
        )}
      </Panel>
    </div>
  )
}
