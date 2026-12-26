import { useEffect, useState } from 'react'
import { Badge, cx, Empty, get, patch, useAction, useAsync, useSession } from '@kasi/ui'
import { dueLabel, isOverdue, PRIORITY, useLive, type Task } from '../lib.ts'
import { openTask } from './Projects.tsx'
import { Skeleton } from './Skeleton.tsx'

const KEY = () => `one:focus:${new Date().toISOString().slice(0, 10)}`
const load = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY()) ?? '[]') as string[] } catch { return [] } }
const SESSION = 25 * 60

/** Focus mode: pick today's top three, then work through them with a focus timer. */
export function FocusPage() {
  const { me } = useSession()
  const { data, loading, reload } = useAsync(() => get<Task[]>('/api/one/tasks?assignee=me&open=1'), [])
  const [top, setTop] = useState<string[]>(load)
  const [current, setCurrent] = useState<string | null>(null)
  const [left, setLeft] = useState(SESSION)
  const [running, setRunning] = useState(false)
  const [doneToday, setDoneToday] = useState(0)
  const { run } = useAction()
  useLive(reload, ['task'])
  useEffect(() => { try { localStorage.setItem(KEY(), JSON.stringify(top)) } catch { /* ignore */ } }, [top])
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setLeft((l) => {
      if (l <= 1) { setRunning(false); try { new Notification('Focus session complete 🎉') } catch { /* unsupported */ } return SESSION }
      return l - 1
    }), 1000)
    return () => clearInterval(t)
  }, [running])
  useEffect(() => { document.title = running ? `${fmt(left)} · Focus · ONE` : 'ONE' }, [running, left])
  useEffect(() => () => { document.title = 'ONE' }, [])

  if (loading && !data) return <div className="k-page"><Skeleton rows={6} /></div>
  const tasks = data ?? []
  const picked = top.map((id) => tasks.find((t) => t.id === id)).filter((t): t is Task => !!t)
  const suggestions = tasks.filter((t) => !top.includes(t.id)).sort((a, b) => score(b) - score(a))
  const active = picked.find((t) => t.id === current) ?? picked[0]
  const complete = async (t: Task) => {
    const r = await run(() => patch(`/api/one/tasks/${t.id}`, { status: 'done' }), 'Done! One less thing ✨')
    if (r) { setTop((x) => x.filter((y) => y !== t.id)); setDoneToday((n) => n + 1); if (current === t.id) setCurrent(null); reload() }
  }
  const pct = ((SESSION - left) / SESSION) * 100

  return (
    <div className="k-page one-focus">
      <div className="k-page-head">
        <div><h1>🎯 Focus</h1><p className="k-muted">Pick up to three things that would make today a win, {me?.name.split(' ')[0]}. Everything else can wait.</p></div>
        {doneToday > 0 && <Badge tone="ok">🔥 {doneToday} done this session</Badge>}
      </div>
      <div className="one-focus-grid">
        <section className="k-card one-focus-main">
          <h3>Today's top three</h3>
          {!picked.length ? <Empty icon="🧘" title="Choose your priorities">Tap ＋ on a suggestion to add it here.</Empty> : (
            <ol className="one-top3">
              {picked.map((t, i) => (
                <li key={t.id} className={cx(active?.id === t.id && 'is-active')}>
                  <span className="one-top3-n">{i + 1}</span>
                  <button className="one-check" aria-label={`Complete ${t.title}`} onClick={() => complete(t)} />
                  <button className="one-top3-title" onClick={() => setCurrent(t.id)}>{t.title}<small className="k-muted">{t.project_name ?? 'No project'}{t.due_at ? ` · ${dueLabel(t.due_at)}` : ''}</small></button>
                  <button className="k-icon-btn one-xs" aria-label="Details" onClick={() => openTask(t.id)}>↗</button>
                  <button className="k-icon-btn one-xs" aria-label={`Remove ${t.title} from top three`} onClick={() => setTop((x) => x.filter((y) => y !== t.id))}>✕</button>
                </li>
              ))}
            </ol>
          )}
          <div className="one-timer">
            <div className="one-ring" style={{ ['--p' as string]: `${pct}%` }} role="timer" aria-label={`${fmt(left)} remaining`}><span>{fmt(left)}</span></div>
            <div className="k-stack" style={{ gap: '.4rem' }}>
              <strong>{active ? `Working on: ${active.title}` : 'Pick a task to focus on'}</strong>
              <div className="k-row">
                <button className="k-btn k-btn-primary" disabled={!active} onClick={() => setRunning((r) => !r)}>{running ? '⏸ Pause' : '▶ Start focus'}</button>
                <button className="k-btn k-btn-ghost" onClick={() => { setRunning(false); setLeft(SESSION) }}>Reset</button>
              </div>
              <small className="k-fine">25-minute sessions. Close the noise and do one thing well.</small>
            </div>
          </div>
        </section>
        <aside className="k-card">
          <h3>Suggestions</h3>
          {!suggestions.length ? <p className="k-fine">Nothing else assigned to you. 🙌</p> : (
            <ul className="k-list one-suggest">
              {suggestions.slice(0, 12).map((t) => (
                <li key={t.id}>
                  <button className="k-icon-btn one-xs" aria-label={`Add ${t.title} to top three`} disabled={top.length >= 3} onClick={() => setTop((x) => [...x, t.id].slice(0, 3))}>＋</button>
                  <button className="one-suggest-title" onClick={() => openTask(t.id)}>
                    <span className="k-ellipsis">{t.title}</span>
                    <small className={cx('k-muted', isOverdue(t.due_at, t.status) && 'one-late')}>{t.due_at ? dueLabel(t.due_at) : 'No date'}{t.priority !== 'medium' ? ` · ${PRIORITY[t.priority].label}` : ''}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  )
}

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
/** Overdue and urgent work floats up. */
function score(t: Task) {
  const pr = { low: 0, medium: 1, high: 2, urgent: 3 }[t.priority]
  const due = t.due_at ? Math.max(-5, Math.min(5, (Date.now() - new Date(t.due_at).getTime()) / 86_400_000)) : -3
  return pr * 2 + due + (t.status === 'doing' ? 1.5 : 0)
}
