import { useEffect, useMemo, useState } from 'react'
import { cx, Empty, get, useAsync } from '@kasi/ui'
import { STATUSES, useLive, type Task } from '../lib.ts'
import { navigate } from '../router.tsx'
import { TaskCard } from './Projects.tsx'
import { Skeleton } from './Skeleton.tsx'

type View = 'open' | 'today' | 'overdue' | 'week' | 'done'
const VIEWS: { id: View; label: string }[] = [
  { id: 'open', label: 'All open' }, { id: 'today', label: 'Today' }, { id: 'overdue', label: 'Overdue' }, { id: 'week', label: 'Next 7 days' }, { id: 'done', label: 'Done' },
]

export function TasksPage({ openId }: { openId?: string }) {
  const [view, setView] = useState<View>('open')
  const [who, setWho] = useState<'me' | 'all'>('me')
  const qs = useMemo(() => {
    const q = new URLSearchParams()
    if (who === 'me') q.set('assignee', 'me')
    if (view === 'done') q.set('status', 'done')
    else { q.set('open', '1'); if (view !== 'open') q.set('due', view) }
    return q.toString()
  }, [view, who])
  const { data, loading, reload } = useAsync(() => get<Task[]>(`/api/one/tasks?${qs}`), [qs])
  useLive(reload, ['task'])
  // /tasks/:id deep links (search, notifications) open the drawer on top of the list.
  useEffect(() => { if (openId) navigate(`/tasks?task=${openId}`, { replace: true }) }, [openId])

  const groups = view === 'done' ? [{ id: 'done', label: 'Done', icon: '●', tasks: data ?? [] }] : STATUSES.filter((s) => s.id !== 'done').map((s) => ({ ...s, tasks: (data ?? []).filter((t) => t.status === s.id) }))
  return (
    <div className="k-page">
      <div className="k-page-head">
        <div><h1>{who === 'me' ? 'My tasks' : 'All tasks'}</h1><p className="k-muted">Press <kbd>n</kbd> anywhere to quick-add.</p></div>
        <div className="k-seg k-seg-sm" role="tablist" aria-label="Whose tasks">
          <button role="tab" aria-selected={who === 'me'} className={cx(who === 'me' && 'is-active')} onClick={() => setWho('me')}>Mine</button>
          <button role="tab" aria-selected={who === 'all'} className={cx(who === 'all' && 'is-active')} onClick={() => setWho('all')}>Everyone</button>
        </div>
      </div>
      <div className="k-row k-wrap one-filters">
        {VIEWS.map((v) => <button key={v.id} className={cx('k-chip', view === v.id && 'is-active')} aria-pressed={view === v.id} onClick={() => setView(v.id)}>{v.label}</button>)}
      </div>
      {loading && !data ? <Skeleton rows={5} /> : !data?.length ? (
        <Empty icon={view === 'overdue' ? '🎉' : '🌱'} title={view === 'overdue' ? 'Nothing overdue — nice.' : 'No tasks here'}>
          <button className="k-btn k-btn-soft" onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n' }))}>Quick add a task</button>
        </Empty>
      ) : (
        <div className="one-task-groups">
          {groups.filter((g) => g.tasks.length).map((g) => (
            <section key={g.id} className="one-task-group">
              <h3>{g.icon} {g.label} <span className="k-muted">{g.tasks.length}</span></h3>
              <div className="one-task-list">{g.tasks.map((t) => <TaskCard key={t.id} t={t} />)}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
