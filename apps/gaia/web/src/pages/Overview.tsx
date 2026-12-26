import { useState } from 'react'
import { BarChart, Empty, get, post, Sparkline, timeAgo, useAction, useAsync, useSession } from '@kasi/ui'
import { Link, navigate } from '../router.tsx'
import { AnimatedNumber, AreaChart, compact, duration, Panel, SeverityBadge, Skeleton, StatusBadge, useInterval, useLive, useLiveReload } from '../lib.tsx'
import type { GaiaEvent, Overview } from '../types.ts'

export function OverviewPage() {
  const { me } = useSession()
  const { data, loading, reload, setData } = useAsync(() => get<Overview>('/api/overview'), [])
  const [feed, setFeed] = useState<GaiaEvent[]>([])
  const { busy, run } = useAction()
  useInterval(reload, 20_000)
  useLiveReload(reload, ['incident', 'events'], 4000)
  useLive((m) => {
    if (m.kind !== 'events') return
    setFeed((f) => [...m.events.slice().reverse(), ...f].slice(0, 30))
    setData((d) => d && { ...d, eventsPerMin: [...d.eventsPerMin.slice(0, -1), (d.eventsPerMin.at(-1) ?? 0) + m.count] })
  })

  const simulate = (scenario: 'normal' | 'incident') => run(async () => {
    const r = await post<{ accepted: number }>('/api/simulate', { scenario, minutes: scenario === 'normal' ? 5 : 3 })
    reload()
    return r
  }, scenario === 'incident' ? 'Incident scenario injected — watch the feed' : 'Simulated 5 minutes of traffic')

  if (loading && !data) return <div className="k-page"><div className="k-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="k-stat"><Skeleton rows={2} /></div>)}</div><Skeleton rows={6} /></div>
  if (!data) return <div className="k-page"><Empty icon="🛰️" title="Couldn't load the overview">Check your connection and try again.</Empty></div>

  const events = [...feed, ...data.recentEvents.filter((e) => !feed.some((f) => f.id === e.id))].slice(0, 15)
  const fresh = data.sources === 0
  const canAct = me?.role !== 'analyst' || me?.accountRole === 'admin'

  return (
    <div className="k-page g-overview">
      <div className="k-page-head">
        <div><h1>Mission control</h1><p className="k-muted">Everything GAIA is watching, live.</p></div>
        {canAct && <div className="k-row">
          <button className="k-btn k-btn-soft" disabled={busy} onClick={() => simulate('normal')}>⚡ Simulate traffic</button>
          <button className="k-btn k-btn-danger" disabled={busy} onClick={() => simulate('incident')}>🔥 Inject incident</button>
        </div>}
      </div>

      {fresh && <div className="g-hint">
        <div><strong>Connect your first app</strong><p>Create a source to get an ingest key, then paste it into your app or use the SDK. Or press “Simulate traffic” to explore with sample data.</p></div>
        <Link className="k-btn k-btn-primary" to="/sources?connect=1">Connect an app</Link>
      </div>}

      <div className="k-stats g-stats">
        <div className="k-stat g-stat-live">
          <span className="k-stat-label">Events / min</span>
          <strong className="k-stat-value"><AnimatedNumber value={data.eventsLastMin} /></strong>
          <Sparkline data={data.eventsPerMin} />
          <span className="k-stat-hint">{compact(data.events24h)} in the last 24h</span>
        </div>
        <button className={`k-stat g-stat-btn ${data.openIncidents ? 'is-hot' : ''}`} onClick={() => navigate('/incidents')}>
          <span className="k-stat-label">Open incidents</span>
          <strong className="k-stat-value"><AnimatedNumber value={data.openIncidents} /></strong>
          <span className="k-stat-hint">{data.criticalActive} critical active · {data.acknowledged} acknowledged</span>
        </button>
        <div className="k-stat">
          <span className="k-stat-label">MTTA · MTTR</span>
          <strong className="k-stat-value">{duration(data.mttaSec)} <span className="k-muted">·</span> {duration(data.mttrSec)}</strong>
          <span className="k-stat-hint">Mean time to acknowledge / resolve, 30 days</span>
        </div>
        <div className="k-stat">
          <span className="k-stat-label">Alerts · 24h</span>
          <strong className="k-stat-value"><AnimatedNumber value={data.alerts24h} /></strong>
          <span className="k-stat-hint">{data.rules?.enabled ?? 0} of {data.rules?.n ?? 0} rules active · {data.sources} source{data.sources === 1 ? '' : 's'}</span>
        </div>
      </div>

      <div className="g-grid-main">
        <Panel title="Throughput · last 60 minutes" actions={<Link className="k-btn k-btn-sm k-btn-ghost" to="/explorer">Explore →</Link>}>
          <AreaChart data={data.eventsPerMin} height={150} label="Events per minute, last hour" />
          <div className="g-axis"><span>-60m</span><span>-30m</span><span>now</span></div>
          {data.firingRules.length > 0 && <div className="g-firing">{data.firingRules.map((f, i) => <span key={i} className="g-chip-hot">● {f.name}{f.subject ? ` · ${f.subject}` : ''}</span>)}</div>}
        </Panel>

        <Panel title={<>Live feed <span className="g-live is-on"><i /></span></>}>
          {events.length === 0 ? <Empty icon="📭" title="No events yet">Events appear here the moment they're ingested.</Empty> : (
            <ul className="g-feed">
              {events.map((e) => (
                <li key={e.id} className={e.type.includes('sos') || e.type.includes('fail') ? 'is-hot' : ''}>
                  <code>{e.type}</code>
                  <span className="g-feed-subj">{e.subject}</span>
                  {e.value !== undefined && e.value !== null && <span className="g-feed-val">{e.metric}={e.value}</span>}
                  <em>{e.source} · {timeAgo(e.at)}</em>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="g-grid-3">
        <Panel title="Recent incidents" actions={<Link className="k-btn k-btn-sm k-btn-ghost" to="/incidents">All →</Link>} className="g-span-2">
          {data.recentIncidents.length === 0 ? <Empty icon="🌤️" title="All quiet">No incidents yet. Install a rule template to start watching.</Empty> : (
            <ul className="g-inc-list">
              {data.recentIncidents.map((i) => (
                <li key={i.id}><Link to={`/incidents/${i.id}`}>
                  <span className={`g-sev-dot sev-${i.severity}`} aria-hidden="true" />
                  <span className="g-inc-title"><b>#{i.number}</b> {i.title}</span>
                  <SeverityBadge s={i.severity} /><StatusBadge s={i.status} />
                  <em>{timeAgo(i.openedAt)}</em>
                </Link></li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Top sources · 24h">
          {data.topSources.length === 0 ? <p className="k-muted">No traffic yet.</p> : <BarChart data={data.topSources.map((s) => ({ label: s.source, value: s.n }))} format={compact} height={150} />}
          <h4 className="g-sub">Top event types</h4>
          <ul className="g-toplist">{data.topTypes.slice(0, 6).map((t) => {
            const max = data.topTypes[0]?.n || 1
            return <li key={t.type}><code>{t.type}</code><span className="g-meter"><i style={{ width: `${(t.n / max) * 100}%` }} /></span><b>{compact(t.n)}</b></li>
          })}</ul>
        </Panel>
      </div>

      <Panel title="Events per hour · 24h">
        <BarChart data={data.hourly.map((h) => ({ label: `${String(new Date(h.hour * 3_600_000).getHours()).padStart(2, '0')}h`, value: h.n }))} format={compact} height={120} />
      </Panel>
    </div>
  )
}
