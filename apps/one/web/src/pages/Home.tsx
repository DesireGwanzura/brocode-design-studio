import { useState, type ReactNode } from 'react'
import { Avatar, Badge, BarChart, cx, Empty, get, patch, Sparkline, timeAgo, useAction, useAsync, useCalls, useSession } from '@kasi/ui'
import { compactRands, dueLabel, greeting, isOverdue, PRIORITY, rands, useLive, type Activity, type Incident, type Meeting, type Priority, type Status } from '../lib.ts'
import { Link, navigate } from '../router.tsx'
import { openTask } from './Projects.tsx'
import { Skeleton } from './Skeleton.tsx'
import { startMeeting } from './Calendar.tsx'

type HomeTask = { id: string; title: string; status: Status; priority: Priority; due_at: string | null; tags: string[]; project_name: string | null; project_color: string | null }
type Home = {
  kpis: { openTasks: number; overdue: number; doneThisWeek: number; pipeline: number; wonThisMonth: number; revenueThisMonth: number | null; outstanding: number | null; teamOnline: number; teamSize: number }
  trends: { tasksDone: { label: string; value: number }[]; revenue: { label: string; value: number }[] | null }
  myTasks: HomeTask[]; meetings: Omit<Meeting, 'attendees'>[]; activity: (Activity & { actor_avatar: string | null })[]
  incidents: Incident[]; followUps: { id: string; name: string; company: string | null; stage: string; value: number; follow_up_at: string }[]
}
const KIND_ICON: Record<string, string> = { task: '✅', project: '📋', crm: '🤝', finance: '💸', doc: '📝', people: '👥', chat: '💬', meeting: '📅', incident: '🚨', workspace: '🏢' }

export function HomePage() {
  const { me } = useSession()
  const { startCall } = useCalls()
  const { data, loading, reload, setData } = useAsync(() => get<Home>('/api/one/home'), [])
  const { run } = useAction()
  const [fresh, setFresh] = useState<string | null>(null)
  useLive((e) => {
    if (e.type === 'activity' && data) { setData({ ...data, activity: [{ ...e.item, actor_avatar: null }, ...data.activity].slice(0, 15) }); setFresh(e.item.id) }
    else reload()
  })

  if (loading && !data) return <div className="k-page"><Skeleton rows={2} /><div className="k-stats">{[1, 2, 3, 4].map((i) => <div key={i} className="one-skel one-skel-stat" />)}</div><Skeleton rows={4} /></div>
  if (!data) return null
  const k = data.kpis
  const first = me?.name.split(' ')[0]
  const complete = async (t: HomeTask) => {
    setData({ ...data, myTasks: data.myTasks.filter((x) => x.id !== t.id) })
    await run(() => patch(`/api/one/tasks/${t.id}`, { status: 'done' }), 'Nice — task done ✅')
  }
  const doneTotal = data.trends.tasksDone.reduce((a, b) => a + b.value, 0)

  return (
    <div className="k-page one-home">
      <section className="one-hero">
        <div>
          <p className="one-hero-date">{new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>{greeting()}, {first} 👋</h1>
          <p className="k-muted">
            {data.myTasks.length ? `You have ${data.myTasks.length} task${data.myTasks.length === 1 ? '' : 's'} for today` : 'Your day is clear'}
            {data.meetings.length ? ` and ${data.meetings.length} meeting${data.meetings.length === 1 ? '' : 's'}` : ''}.
            {k.overdue ? ` ${k.overdue} overdue across the team.` : ''}
          </p>
        </div>
        <div className="k-row k-wrap">
          <Link to="/focus" className="k-btn k-btn-primary">🎯 Plan my day</Link>
          <button className="k-btn k-btn-soft" onClick={() => window.dispatchEvent(new Event('one:spotlight'))}>⌘K Search</button>
        </div>
      </section>

      {!!data.incidents.length && (
        <section className="one-incident-strip" role="alert">
          <span className="one-pulse" aria-hidden />
          <div className="one-incident-main">
            <strong>{data.incidents.length} open incident{data.incidents.length > 1 ? 's' : ''} from GAIA</strong>
            <span className="k-muted k-ellipsis">{data.incidents[0].title}</span>
          </div>
          {data.incidents[0].task_id && <button className="k-btn k-btn-sm" onClick={() => openTask(data.incidents[0].task_id!)}>Open task</button>}
          <Link to="/insights" className="k-btn k-btn-sm k-btn-danger">View incidents</Link>
        </section>
      )}

      <div className="one-kpis">
        <Kpi icon="✅" label="Open tasks" value={k.openTasks} hint={k.overdue ? <span className="one-late">{k.overdue} overdue</span> : 'none overdue'} to="/tasks" />
        <Kpi icon="🏁" label="Done (7 days)" value={k.doneThisWeek} hint={`${doneTotal} in 14 days`} trend={data.trends.tasksDone.map((d) => d.value)} />
        <Kpi icon="🤝" label="Open pipeline" value={compactRands(k.pipeline)} hint={k.wonThisMonth ? `${compactRands(k.wonThisMonth)} won this month` : 'Close a deal this month'} to="/crm" />
        {k.revenueThisMonth !== null
          ? <Kpi icon="💸" label="Revenue this month" value={compactRands(k.revenueThisMonth)} hint={k.outstanding ? `${compactRands(k.outstanding)} outstanding` : 'nothing outstanding'} trend={data.trends.revenue?.map((d) => d.value)} to="/finance" />
          : <Kpi icon="🟢" label="Team online" value={`${k.teamOnline}/${k.teamSize}`} hint="ready to chat" to="/people" />}
      </div>

      <div className="one-home-grid">
        <section className="k-card one-panel">
          <div className="k-row-between"><h3>Today</h3><Link to="/tasks" className="k-link">All tasks →</Link></div>
          {!data.myTasks.length ? <Empty icon="☀️" title="Nothing due today">Enjoy the breathing room — or press <kbd>n</kbd> to add something.</Empty> : (
            <ul className="k-list one-today">
              {data.myTasks.map((t) => (
                <li key={t.id} className={cx('one-today-item', isOverdue(t.due_at, t.status) && 'is-late')}>
                  <button className="one-check" aria-label={`Complete ${t.title}`} onClick={() => complete(t)} />
                  <button className="one-today-main" onClick={() => openTask(t.id)}>
                    <span className="k-ellipsis">{t.title}</span>
                    <small className="k-muted">
                      {t.project_name && <><i className="one-dot-sm" style={{ background: t.project_color ?? undefined }} /> {t.project_name} · </>}
                      {t.due_at ? dueLabel(t.due_at) : 'No date'}
                    </small>
                  </button>
                  {(t.priority === 'high' || t.priority === 'urgent') && <Badge tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Badge>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="k-card one-panel">
          <div className="k-row-between"><h3>Meetings today</h3><Link to="/calendar" className="k-link">Calendar →</Link></div>
          {!data.meetings.length ? <Empty icon="📅" title="No meetings today"><Link to="/calendar" className="k-btn k-btn-soft k-btn-sm">Schedule one</Link></Empty> : (
            <ul className="k-list">
              {data.meetings.map((m) => {
                const at = new Date(m.starts_at)
                const live = Date.now() >= at.getTime() - 10 * 60_000 && Date.now() <= at.getTime() + m.duration_min * 60_000
                return (
                  <li key={m.id} className="one-meet">
                    <div className="one-meet-time"><strong>{at.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}</strong><small>{m.duration_min}m</small></div>
                    <div className="one-meet-main"><strong className="k-ellipsis">{m.title}</strong><small className="k-muted">{m.attendee_ids.length} people</small></div>
                    <button className={cx('k-btn k-btn-sm', live ? 'k-btn-primary' : 'k-btn-soft')} onClick={() => run(() => startMeeting(m.id, startCall))}>🎥 {live ? 'Join' : 'Start'}</button>
                  </li>
                )
              })}
            </ul>
          )}
          {!!data.followUps.length && (
            <>
              <h3 className="one-mt">Client follow-ups</h3>
              <ul className="k-list">
                {data.followUps.map((c) => (
                  <li key={c.id}><Link to={`/crm/${c.id}`} className="one-follow"><span>🤝 {c.company ?? c.name}</span><small className="k-muted">{rands(c.value)} · {c.stage}</small></Link></li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="k-card one-panel">
          <div className="k-row-between"><h3>Momentum</h3><small className="k-muted">tasks completed · 14 days</small></div>
          <BarChart data={data.trends.tasksDone.map((d, i) => ({ ...d, label: i % 2 ? '' : d.label }))} height={150} />
          {data.trends.revenue && (
            <>
              <div className="k-row-between one-mt"><h3>Revenue</h3><small className="k-muted">paid invoices · 6 months</small></div>
              <Sparkline data={data.trends.revenue.map((d) => d.value)} height={48} />
              <div className="k-row-between k-fine">{data.trends.revenue.map((d) => <span key={d.label}>{d.label}</span>)}</div>
            </>
          )}
        </section>

        <section className="k-card one-panel one-activity">
          <div className="k-row-between"><h3>Live activity <span className="one-live-dot" aria-label="live" /></h3></div>
          {!data.activity.length ? <Empty icon="🌱" title="Quiet so far">Activity from your team shows up here in real time.</Empty> : (
            <ul className="k-list">
              {data.activity.map((a) => (
                <li key={a.id} className={cx('one-act', fresh === a.id && 'is-new')}>
                  {a.actor_name ? <Avatar name={a.actor_name} src={a.actor_avatar} size={28} /> : <span className="one-act-sys" aria-hidden>{KIND_ICON[a.kind] ?? '•'}</span>}
                  <p><strong>{a.actor_name ?? 'ONE'}</strong> {a.text} <small className="k-muted">· {timeAgo(a.created_at)}</small></p>
                  {a.ref_type && a.ref_id && <button className="k-icon-btn" aria-label="Open" onClick={() => a.ref_type === 'task' ? openTask(a.ref_id!) : navigate(refLink(a.ref_type!, a.ref_id!))}>›</button>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

const refLink = (type: string, id: string) => ({ project: `/projects/${id}`, contact: `/crm/${id}`, doc: `/docs/${id}`, invoice: `/finance/${id}`, meeting: '/calendar' } as Record<string, string>)[type] ?? '/'

function Kpi({ icon, label, value, hint, trend, to }: { icon: string; label: string; value: ReactNode; hint?: ReactNode; trend?: number[]; to?: string }) {
  const body = (
    <>
      <div className="k-row-between"><span className="one-kpi-label">{label}</span><span className="one-kpi-icon" aria-hidden>{icon}</span></div>
      <strong className="one-kpi-value">{value}</strong>
      {hint && <small className="k-muted">{hint}</small>}
      {trend && trend.some(Boolean) && <div className="one-kpi-spark"><Sparkline data={trend} height={30} /></div>}
    </>
  )
  return to ? <Link to={to} className="one-kpi">{body}</Link> : <div className="one-kpi">{body}</div>
}
