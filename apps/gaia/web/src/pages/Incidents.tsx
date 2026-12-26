import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Avatar, Empty, focusConversation, get, patch, post, Tabs, timeAgo, useAction, useAsync, useCalls, useSession, useToast, cx } from '@kasi/ui'
import { Link, navigate } from '../router.tsx'
import { AreaChart, duration, SeverityBadge, Skeleton, StatusBadge, useLiveReload } from '../lib.tsx'
import type { Incident, IncidentDetail, TeamMember } from '../types.ts'

type Filter = 'active' | 'open' | 'acknowledged' | 'resolved' | 'all'

export function IncidentsPage({ selected }: { selected: string | null }) {
  const [filter, setFilter] = useState<Filter>('active')
  const [sev, setSev] = useState('')
  const [q, setQ] = useState('')
  const qs = new URLSearchParams({ ...(filter !== 'all' && { status: filter }), ...(sev && { severity: sev }), ...(q && { q }) }).toString()
  const { data, loading, reload } = useAsync(() => get<Incident[]>(`/api/incidents?${qs}`), [qs])
  useLiveReload(reload, ['incident'])

  return (
    <div className={cx('k-page g-incidents', selected && 'has-drawer')}>
      <div className="k-page-head">
        <div><h1>Incidents</h1><p className="k-muted">Alerts grouped by rule and subject, with evidence and a timeline.</p></div>
      </div>
      <div className="g-toolbar">
        <Tabs<Filter> value={filter} onChange={setFilter} items={[
          { id: 'active', label: 'Active' }, { id: 'open', label: 'Open' }, { id: 'acknowledged', label: 'Acknowledged' }, { id: 'resolved', label: 'Resolved' }, { id: 'all', label: 'All' },
        ]} />
        <select aria-label="Severity" value={sev} onChange={(e) => setSev(e.target.value)}>
          <option value="">All severities</option><option value="critical">Critical</option><option value="warn">Warn</option><option value="info">Info</option>
        </select>
        <input type="search" placeholder="Search title or subject…" aria-label="Search incidents" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading && !data ? <Skeleton rows={6} height={44} /> : !data?.length ? (
        <Empty icon="🌤️" title={filter === 'active' ? 'No active incidents' : 'Nothing matches'}>
          {filter === 'active' ? 'GAIA is watching. When a rule fires, the incident shows up here instantly.' : 'Try another filter.'}
        </Empty>
      ) : (
        <div className="g-table-wrap">
          <table className="k-table g-inc-table">
            <thead><tr><th>#</th><th>Incident</th><th>Severity</th><th>Status</th><th>Alerts</th><th>Assignee</th><th>Opened</th></tr></thead>
            <tbody>
              {data.map((i) => (
                <tr key={i.id} className={cx(i.id === selected && 'is-selected', i.status === 'open' && i.severity === 'critical' && 'is-crit')} onClick={() => navigate(`/incidents/${i.id}`)} tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/incidents/${i.id}`)}>
                  <td className="k-muted">{i.number}</td>
                  <td><strong>{i.title}</strong><div className="k-muted g-small">{i.ruleName}</div></td>
                  <td><SeverityBadge s={i.severity} /></td>
                  <td><StatusBadge s={i.status} /></td>
                  <td>{i.alertCount}</td>
                  <td>{i.assignee ? <span className="k-row"><Avatar name={i.assignee.name} src={i.assignee.avatar} size={22} />{i.assignee.name}</span> : <span className="k-muted">—</span>}</td>
                  <td title={i.openedAt}>{timeAgo(i.openedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && <IncidentDrawer id={selected} onChanged={reload} />}
    </div>
  )
}

function IncidentDrawer({ id, onChanged }: { id: string; onChanged: () => void }) {
  const { me, can } = useSession()
  const toast = useToast()
  const { startCall } = useCalls()
  const { data, loading, reload, error } = useAsync(() => get<IncidentDetail>(`/api/incidents/${id}`), [id])
  const team = useAsync(() => get<TeamMember[]>('/api/team'), [])
  const [note, setNote] = useState('')
  const { busy, run } = useAction()
  useLiveReload(reload, ['incident'], 1000)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open], .k-palette')) navigate('/incidents') }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const act = (fn: () => Promise<unknown>, msg: string) => run(async () => { await fn(); reload(); onChanged() }, msg)
  const warRoom = (call: 'none' | 'audio' | 'video') => run(async () => {
    const r = await post<{ conversation: { id: string }; participants: string[] }>(`/api/incidents/${id}/war-room`, { call })
    if (call === 'none') {
      navigate('/chat')
      setTimeout(() => focusConversation(r.conversation.id), 150)
      return
    }
    if (!r.participants.length) { toast('No teammates in this workspace yet — invite someone first', 'info'); return }
    await startCall(r.participants, call, r.conversation.id)
    reload()
  })

  // Portal out of the animated page container so `position: fixed` is relative to the viewport.
  return createPortal(
    <aside className="g-drawer" aria-label="Incident details">
      <div className="g-drawer-head">
        <button className="k-icon-btn" aria-label="Close" onClick={() => navigate('/incidents')}>✕</button>
        {data && <span className="k-muted">Incident #{data.number}</span>}
      </div>
      {error ? <Empty icon="🔍" title="Incident not found">It may belong to another workspace or have been removed.</Empty>
        : loading && !data ? <Skeleton rows={8} /> : data && <div className="g-drawer-body">
        <h2>{data.title}</h2>
        <div className="k-row k-wrap">
          <SeverityBadge s={data.severity} /><StatusBadge s={data.status} />
          <span className="k-muted g-small">opened {timeAgo(data.openedAt)} · {data.alertCount} alert{data.alertCount === 1 ? '' : 's'}
            {data.acknowledgedAt && ` · acked in ${duration((Date.parse(data.acknowledgedAt) - Date.parse(data.openedAt)) / 1000)}`}
            {data.resolvedAt && ` · resolved in ${duration((Date.parse(data.resolvedAt) - Date.parse(data.openedAt)) / 1000)}`}</span>
        </div>

        <div className="g-actions">
          {data.status === 'open' && <button className="k-btn k-btn-primary" disabled={busy} onClick={() => act(() => post(`/api/incidents/${id}/acknowledge`), 'Acknowledged')}>✋ Acknowledge</button>}
          {data.status !== 'resolved' && <button className="k-btn k-btn-soft" disabled={busy} onClick={() => act(() => post(`/api/incidents/${id}/resolve`, note.trim() ? { note: note.trim() } : {}).then(() => setNote('')), 'Resolved')}>✓ Resolve</button>}
          {data.status === 'resolved' && <button className="k-btn k-btn-soft" disabled={busy} onClick={() => act(() => post(`/api/incidents/${id}/reopen`), 'Reopened')}>↺ Reopen</button>}
          <select aria-label="Assignee" value={data.assignee?.id ?? ''} disabled={busy} onChange={(e) => act(() => patch(`/api/incidents/${id}`, { assigneeId: e.target.value || null }), 'Assignee updated')}>
            <option value="">Unassigned</option>
            {team.data?.map((m) => <option key={m.id} value={m.id}>{m.you ? `${m.name} (you)` : m.name}</option>)}
          </select>
        </div>
        <div className="g-actions">
          <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy || !can('chat')} title={can('chat') ? '' : 'Team plan'} onClick={() => warRoom('none')}>💬 Open incident chat</button>
          <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy || !can('calls')} title={can('calls') ? '' : 'Team plan'} onClick={() => warRoom('audio')}>📞 Start war-room call</button>
          {can('video_calls') && <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => warRoom('video')}>🎥 Video</button>}
        </div>

        <section className="g-summary">
          <header><h3>Summary</h3><span className="k-muted g-small">{data.summarySource === 'ai' ? '✨ AI generated' : 'Template'}</span>
            <button className="k-btn k-btn-sm k-btn-ghost" disabled={busy} onClick={() => act(() => post(`/api/incidents/${id}/summary`), 'Summary refreshed')}>Regenerate</button></header>
          <p>{data.summary ?? '—'}</p>
          {data.rule && <p className="k-muted g-small">Rule: <Link to="/rules">{data.rule.name}</Link> — {data.rule.description}</p>}
        </section>

        {data.evidence && <section>
          <h3>Evidence</h3>
          {data.evidence.snapshot && <div className="g-evidence-chart">
            <div className="k-muted g-small">{data.evidence.snapshot.agg}({data.evidence.snapshot.metric}) · last 60 minutes at the time of the alert</div>
            <AreaChart data={data.evidence.snapshot.points.map((p) => p.value)} height={90} label="Metric snapshot" />
          </div>}
          <p className="g-small"><b>Detail:</b> {data.evidence.detail}</p>
          {data.evidence.location && <p className="g-small">📍 <a className="k-link" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${data.evidence.location.lat}&mlon=${data.evidence.location.lng}#map=15/${data.evidence.location.lat}/${data.evidence.location.lng}`}>
            {data.evidence.location.lat.toFixed(4)}, {data.evidence.location.lng.toFixed(4)}</a></p>}
          {data.evidence.samples.length > 0 && <details className="g-samples" open>
            <summary>{data.evidence.samples.length} sample event{data.evidence.samples.length === 1 ? '' : 's'}</summary>
            {data.evidence.samples.map((s) => <pre key={s.id}>{JSON.stringify({ id: s.id, type: s.type, subject: s.subject, at: s.at, ...(s.metric && { metric: s.metric, value: s.value }), ...(s.data && Object.keys(s.data).length ? { data: s.data } : {}) }, null, 2)}</pre>)}
          </details>}
        </section>}

        <section>
          <h3>Timeline</h3>
          <ol className="g-timeline">
            {data.timeline.slice().reverse().map((t) => (
              <li key={t.id} className={`tl-${t.kind}`}>
                <span className="g-tl-dot" aria-hidden="true" />
                <div><p>{t.body}</p><em>{t.actorName ? `${t.actorName} · ` : ''}{timeAgo(t.at)}</em></div>
              </li>
            ))}
          </ol>
          {can('incidents') ? <form className="g-note" onSubmit={(e) => { e.preventDefault(); if (note.trim()) act(() => post(`/api/incidents/${id}/notes`, { body: note.trim() }).then(() => setNote('')), 'Note added') }}>
            <textarea rows={2} placeholder={`Add a note as ${me?.name ?? 'you'}…`} aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={4000} />
            <button className="k-btn k-btn-primary k-btn-sm" disabled={busy || !note.trim()}>Add note</button>
          </form> : <p className="k-muted g-small">Upgrade to Team to acknowledge, resolve and annotate incidents. <Link to="/billing">See plans →</Link></p>}
        </section>
      </div>}
    </aside>,
    document.body,
  )
}
