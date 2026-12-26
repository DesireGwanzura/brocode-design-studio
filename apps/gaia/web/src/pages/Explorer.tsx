import { Fragment, useEffect, useState } from 'react'
import { Badge, Empty, get, timeAgo, useAsync } from '@kasi/ui'
import { AreaChart, compact, Panel, Skeleton } from '../lib.tsx'
import type { GaiaEvent } from '../types.ts'

type Series = { metric: string; agg: string; step: number; points: { minute: number; value: number | null }[]; total: number }

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

export function ExplorerPage() {
  const [f, setF] = useState({ q: '', type: '', source: '', subject: '' })
  const filters = useDebounced(f)
  const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v.trim()) as [string, string][]).toString()
  const events = useAsync(() => get<GaiaEvent[]>(`/api/events?limit=200&${qs}`), [qs])
  const [openId, setOpenId] = useState<string | null>(null)

  const metrics = useAsync(() => get<{ metric: string; n: number }[]>('/api/metrics'), [])
  const [metric, setMetric] = useState('')
  const [agg, setAgg] = useState('count')
  const [minutes, setMinutes] = useState(360)
  const m = metric || metrics.data?.[0]?.metric || ''
  const series = useAsync(() => (m ? get<Series>(`/api/metrics/series?${new URLSearchParams({ metric: m, agg, minutes: String(minutes) })}`) : Promise.resolve(null)), [m, agg, minutes])
  const vals = series.data?.points.map((p) => p.value).filter((v): v is number => v != null) ?? []
  const fmt = (n: number) => (Math.abs(n) >= 1000 ? compact(n) : String(Math.round(n * 100) / 100))

  return (
    <div className="k-page">
      <div className="k-page-head"><div><h1>Explorer</h1><p className="k-muted">Search raw events and chart any metric GAIA has rolled up.</p></div></div>

      <Panel title="Metric chart" actions={<div className="k-row k-wrap">
        <select aria-label="Metric" value={m} onChange={(e) => setMetric(e.target.value)}>
          {!metrics.data?.length && <option value="">No metrics yet</option>}
          {metrics.data?.map((x) => <option key={x.metric} value={x.metric}>{x.metric}</option>)}
        </select>
        <select aria-label="Aggregate" value={agg} onChange={(e) => setAgg(e.target.value)}>{['count', 'sum', 'avg', 'min', 'max'].map((a) => <option key={a}>{a}</option>)}</select>
        <div className="k-seg k-seg-sm" role="group" aria-label="Range">
          {[[60, '1h'], [360, '6h'], [1440, '24h'], [10080, '7d']].map(([v, l]) => (
            <button key={v} className={minutes === v ? 'is-active' : ''} aria-pressed={minutes === v} onClick={() => setMinutes(v as number)}>{l}</button>
          ))}
        </div>
      </div>}>
        {!m ? <Empty icon="📉" title="No metrics yet">Send events with a <code>metric</code> and <code>value</code>, or simulate traffic from the Overview.</Empty>
          : !series.data ? <Skeleton rows={4} /> : <>
            <div className="g-series-stats">
              <span><b>{fmt(series.data.total)}</b> samples</span>
              {vals.length > 0 && <><span>min <b>{fmt(Math.min(...vals))}</b></span><span>max <b>{fmt(Math.max(...vals))}</b></span>
                <span>mean <b>{fmt(vals.reduce((a, b) => a + b, 0) / vals.length)}</b></span></>}
              <span className="k-muted">{series.data.step > 1 ? `${series.data.step}-minute buckets` : 'per minute'}</span>
            </div>
            <AreaChart data={series.data.points.map((p) => p.value)} height={160} label={`${agg}(${m})`} />
            <div className="g-axis"><span>-{minutes >= 1440 ? `${minutes / 1440}d` : `${minutes / 60}h`}</span><span>now</span></div>
          </>}
      </Panel>

      <Panel title="Events" actions={<span className="k-muted g-small">{events.data ? `${events.data.length} shown` : ''}</span>}>
        <div className="g-toolbar">
          <input type="search" aria-label="Search events" placeholder="Search id, type, subject, data…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
          <input aria-label="Type" placeholder="type (e.g. order.*)" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} />
          <input aria-label="Source" placeholder="source" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} />
          <input aria-label="Subject" placeholder="subject" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} />
        </div>
        {events.loading && !events.data ? <Skeleton rows={6} /> : !events.data?.length ? <p className="k-muted">No events match.</p> : (
          <div className="g-table-wrap"><table className="k-table g-events">
            <thead><tr><th>When</th><th>Type</th><th>Subject</th><th>Source</th><th>Value</th></tr></thead>
            <tbody>
              {events.data.map((e) => (
                <Fragment key={e.id}>
                  <tr onClick={() => setOpenId(openId === e.id ? null : e.id)} className={openId === e.id ? 'is-selected' : ''} tabIndex={0} onKeyDown={(k) => k.key === 'Enter' && setOpenId(openId === e.id ? null : e.id)}>
                    <td title={e.at}>{timeAgo(e.at)}</td>
                    <td><code>{e.type}</code></td>
                    <td className="g-trunc">{e.subject}</td>
                    <td><Badge>{e.source}</Badge></td>
                    <td>{e.metric ? <span className="g-small">{e.metric} = <b>{e.value}</b></span> : <span className="k-muted">—</span>}</td>
                  </tr>
                  {openId === e.id && <tr className="g-event-json"><td colSpan={5}><pre className="g-json">{JSON.stringify(e, null, 2)}</pre></td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table></div>
        )}
      </Panel>
    </div>
  )
}
