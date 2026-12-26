import { useMemo, useState, type DragEvent } from 'react'
import {
  Avatar, Badge, cx, del, Empty, Field, get, Modal, patch, post, useAction, useAsync, useCalls, useSession,
} from '@kasi/ui'
import { canManage, dueLabel, isOverdue, PRIORITY, rands, STATUSES, useLive, type Project, type Status, type Task } from '../lib.ts'
import { Link, navigate } from '../router.tsx'
import { QuickAdd } from '../QuickAdd.tsx'
import { Skeleton } from './Skeleton.tsx'
import { goChat } from './Chat.tsx'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#06b6d4', '#0ea5e9']
export const openTask = (id: string) => navigate(`${location.pathname}?task=${id}`)

export function TaskCard({ t, draggable, onDragStart, compact }: { t: Task; draggable?: boolean; onDragStart?: (e: DragEvent) => void; compact?: boolean }) {
  const late = isOverdue(t.due_at, t.status)
  return (
    <button className={cx('one-task', `is-${t.status}`, late && 'is-late')} draggable={draggable} onDragStart={onDragStart}
      onClick={() => openTask(t.id)} aria-label={`${t.title}${t.due_at ? `, due ${dueLabel(t.due_at)}` : ''}`}>
      <span className={cx('one-prio', `is-${t.priority}`)} aria-hidden />
      <span className="one-task-title">{t.source === 'gaia' && '🛡️ '}{t.title}</span>
      <span className="one-task-meta">
        {!compact && t.project_name && <span className="one-proj-pill is-sm"><i style={{ background: t.project_color ?? undefined }} />{t.project_name}</span>}
        {t.tags.slice(0, 2).map((g) => <span key={g} className="one-tag">#{g}</span>)}
        {t.due_at && <span className={cx('one-due', late && 'is-late')}>📅 {dueLabel(t.due_at)}</span>}
        {!!t.comments && <span className="one-due">💬 {t.comments}</span>}
        {t.priority !== 'medium' && t.priority !== 'low' && <Badge tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Badge>}
        {t.assignee_name && <span className="one-task-avatar"><Avatar name={t.assignee_name} src={t.assignee_avatar} size={22} /></span>}
      </span>
    </button>
  )
}

export function ProjectsPage() {
  const { data, loading, reload } = useAsync(() => get<Project[]>('/api/one/projects'), [])
  const [creating, setCreating] = useState(false)
  const [filter, setFilter] = useState<'active' | 'all'>('active')
  useLive(reload, ['project', 'task'])
  const list = (data ?? []).filter((p) => filter === 'all' || p.status === 'active')
  return (
    <div className="k-page">
      <div className="k-page-head">
        <div><h1>Projects</h1><p className="k-muted">Every client job, campaign and internal initiative — with its own board and group chat.</p></div>
        <div className="k-row">
          <div className="k-seg" role="tablist">
            {(['active', 'all'] as const).map((f) => <button key={f} role="tab" aria-selected={filter === f} className={cx(filter === f && 'is-active')} onClick={() => setFilter(f)}>{f === 'active' ? 'Active' : 'All'}</button>)}
          </div>
          <button className="k-btn k-btn-primary" onClick={() => setCreating(true)}>＋ New project</button>
        </div>
      </div>
      {loading && !data ? <Skeleton cards={6} /> : !list.length ? (
        <Empty icon="📋" title="No projects yet"><button className="k-btn k-btn-primary" onClick={() => setCreating(true)}>Create your first project</button></Empty>
      ) : (
        <div className="one-proj-grid">
          {list.map((p) => {
            const pct = p.tasks ? Math.round(((p.done ?? 0) / p.tasks) * 100) : 0
            return (
              <Link key={p.id} to={`/projects/${p.id}`} className="one-proj-card" style={{ ['--proj' as string]: p.color }}>
                <div className="k-row-between"><span className="one-proj-dot" aria-hidden />{p.system ? <Badge tone="err">System</Badge> : p.status !== 'active' && <Badge>{p.status.replace('_', ' ')}</Badge>}</div>
                <h3>{p.name}</h3>
                <p className="k-muted one-clamp">{p.description || (p.customer_name ? `For ${p.customer_name}` : 'No description')}</p>
                <div className="one-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress"><i style={{ width: `${pct}%` }} /></div>
                <div className="k-row-between k-fine">
                  <span>{p.done ?? 0}/{p.tasks ?? 0} done{p.overdue ? <b className="one-late"> · {p.overdue} overdue</b> : null}</span>
                  {p.budget !== undefined && p.budget > 0 && <span>{rands(p.spent ?? 0)} / {rands(p.budget)}</span>}
                </div>
              </Link>
            )
          })}
        </div>
      )}
      <ProjectForm open={creating} onClose={() => setCreating(false)} onSaved={(p) => { setCreating(false); navigate(`/projects/${p.id}`) }} />
    </div>
  )
}

function ProjectForm({ open, onClose, onSaved, project }: { open: boolean; onClose: () => void; onSaved: (p: Project) => void; project?: Omit<Project, 'tasks'> }) {
  const { me } = useSession()
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [color, setColor] = useState(project?.color ?? COLORS[0])
  const [budget, setBudget] = useState(project?.budget !== undefined ? String(project.budget / 100) : '')
  const [customerId, setCustomerId] = useState(project?.customer_id ?? '')
  const { data: contacts } = useAsync(() => (open ? get<{ id: string; name: string; company: string | null }[]>('/api/one/contacts') : Promise.resolve([])), [open])
  const { busy, run } = useAction()
  const save = async () => {
    const body = { name, description, color, ...(canManage(me) ? { budget: Math.round(Number(budget || 0) * 100) } : {}), customerId: customerId || null }
    const p = await run(() => (project ? patch<Project>(`/api/one/projects/${project.id}`, body) : post<Project>('/api/one/projects', body)), project ? 'Project updated' : 'Project created')
    if (p) onSaved(p)
  }
  return (
    <Modal open={open} onClose={onClose} title={project ? 'Edit project' : 'New project'}
      footer={<button className="k-btn k-btn-primary" disabled={busy || !name.trim()} onClick={save}>{project ? 'Save' : 'Create project'}</button>}>
      <div className="k-stack">
        <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Website refresh for Ubuntu Bakery" autoFocus /></Field>
        <Field label="Description"><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <div className="k-grid-2">
          <Field label="Client"><select value={customerId} onChange={(e) => setCustomerId(e.target.value)}><option value="">Internal</option>{contacts?.map((c) => <option key={c.id} value={c.id}>{c.company ?? c.name}</option>)}</select></Field>
          {canManage(me) && <Field label="Budget (R)"><input type="number" min={0} value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="0" /></Field>}
        </div>
        <fieldset className="one-colors"><legend className="k-fine">Colour</legend>
          {COLORS.map((c) => <button key={c} type="button" aria-label={`Colour ${c}`} aria-pressed={color === c} className={cx(color === c && 'is-active')} style={{ background: c }} onClick={() => setColor(c)} />)}
        </fieldset>
      </div>
    </Modal>
  )
}

type Detail = Omit<Project, 'tasks'> & { tasks: Task[]; docs: { id: string; title: string; icon: string }[]; invoiced?: number; customer: { id: string; name: string; company: string | null } | null }

export function ProjectBoard({ id }: { id: string }) {
  const { me, can } = useSession()
  const { startCall } = useCalls()
  const { data, loading, reload, setData, error } = useAsync(() => get<Detail>(`/api/one/projects/${id}`), [id])
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<{ status: Status; index: number } | null>(null)
  const [q, setQ] = useState('')
  const [mine, setMine] = useState(false)
  const { run } = useAction()
  useLive(reload, ['task', 'project'])

  const columns = useMemo(() => {
    const tasks = (data?.tasks ?? []).filter((t) => (!q || t.title.toLowerCase().includes(q.toLowerCase())) && (!mine || t.assignee_id === me?.id))
    return STATUSES.map((s) => ({ ...s, tasks: tasks.filter((t) => t.status === s.id).sort((a, b) => a.position - b.position) }))
  }, [data, q, mine, me?.id])

  if (error) return <div className="k-page"><Empty icon="🔍" title="Project not found"><Link to="/projects" className="k-btn">Back to projects</Link></Empty></div>
  if (loading && !data) return <div className="k-page"><Skeleton rows={2} /><Skeleton board /></div>
  if (!data) return null

  const drop = async (status: Status, index: number) => {
    const t = data.tasks.find((x) => x.id === dragId)
    setDragId(null); setOver(null)
    if (!t) return
    // Optimistic reorder so the card lands instantly.
    const rest = data.tasks.filter((x) => x.id !== t.id)
    const col = rest.filter((x) => x.status === status).sort((a, b) => a.position - b.position)
    col.splice(index, 0, { ...t, status })
    const renum = col.map((x, i) => ({ ...x, position: i }))
    setData({ ...data, tasks: [...rest.filter((x) => x.status !== status), ...renum] })
    await run(() => post(`/api/one/tasks/${t.id}/move`, { status, index }))
    reload()
  }
  const indexFor = (e: DragEvent, status: Status) => {
    const cards = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-card]')).filter((c) => c.dataset.card !== dragId)
    const y = e.clientY
    const i = cards.findIndex((c) => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2 })
    return { status, index: i === -1 ? cards.length : i }
  }
  const openChat = async () => {
    const r = await run(() => post<{ conversationId: string }>(`/api/one/projects/${id}/chat`, {}))
    if (r) goChat(r.conversationId)
  }
  const huddle = async () => {
    const ids = [...new Set(data.tasks.map((t) => t.assignee_id).filter((x): x is string => !!x && x !== me?.id))]
    if (!ids.length) return
    const r = can('group_chat') ? await run(() => post<{ conversationId: string }>(`/api/one/projects/${id}/chat`, {})) : undefined
    await startCall(ids, 'video', r?.conversationId)
  }
  const pct = data.tasks.length ? Math.round((data.tasks.filter((t) => t.status === 'done').length / data.tasks.length) * 100) : 0

  return (
    <div className="k-page one-board-page" style={{ ['--proj' as string]: data.color }}>
      <div className="one-board-head">
        <div className="k-stack" style={{ gap: '.3rem' }}>
          <Link to="/projects" className="k-fine one-back">← Projects</Link>
          <h1><span className="one-proj-dot" aria-hidden /> {data.name}</h1>
          <div className="k-row k-wrap k-fine">
            {data.customer && <Link to={`/crm/${data.customer.id}`} className="one-proj-pill">🤝 {data.customer.company ?? data.customer.name}</Link>}
            <span>{pct}% complete</span>
            {data.budget !== undefined && data.budget > 0 && <span>· Budget {rands(data.budget)} · Spent {rands(data.spent ?? 0)}</span>}
            {data.invoiced !== undefined && data.invoiced > 0 && <span>· Invoiced {rands(data.invoiced)}</span>}
          </div>
        </div>
        <div className="k-row k-wrap">
          <button className="k-btn k-btn-soft" onClick={openChat} disabled={!can('group_chat')} title={can('group_chat') ? 'Open the project group chat' : 'Group chat is on paid plans'}>💬 Project chat</button>
          <button className="k-btn k-btn-soft" onClick={huddle} disabled={!can('video_calls')} title="Video huddle with everyone assigned">🎥 Huddle</button>
          {!data.system && <button className="k-btn k-btn-ghost" onClick={() => setEditing(true)}>Edit</button>}
          {!data.system && canManage(me) && <button className="k-icon-btn" aria-label="Delete project" onClick={() => { if (confirm(`Delete “${data.name}” and its tasks?`)) void run(() => del(`/api/one/projects/${id}`), 'Project deleted').then((r) => r && navigate('/projects')) }}>🗑</button>}
          <button className="k-btn k-btn-primary" onClick={() => setAdding(true)}>＋ Task</button>
        </div>
      </div>
      <div className="k-row one-board-tools">
        <input type="search" placeholder="Filter tasks…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter tasks" />
        <button className={cx('k-chip', mine && 'is-active')} aria-pressed={mine} onClick={() => setMine((m) => !m)}>Only mine</button>
        <span className="k-fine one-hide-sm">Drag cards between columns · click to open</span>
      </div>
      <div className="one-board" role="list" aria-label="Kanban board">
        {columns.map((col) => (
          <section key={col.id} role="listitem" aria-label={`${col.label}, ${col.tasks.length} tasks`}
            className={cx('one-col', `is-${col.id}`, over?.status === col.id && 'is-over')}
            onDragOver={(e) => { if (!dragId) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; const o = indexFor(e, col.id); if (o.status !== over?.status || o.index !== over?.index) setOver(o) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null) }}
            onDrop={(e) => { e.preventDefault(); const o = indexFor(e, col.id); void drop(col.id, o.index) }}>
            <header><span>{col.icon} {col.label}</span><Badge>{col.tasks.length}</Badge></header>
            <div className="one-col-body">
              {col.tasks.map((t, i) => (
                <div key={t.id} data-card={t.id} className={cx('one-card-wrap', dragId === t.id && 'is-dragging', over?.status === col.id && over.index === i && dragId !== t.id && 'is-drop-before')}>
                  <TaskCard t={t} compact draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; setDragId(t.id) }} />
                  <MoveMenu t={t} onMove={(s) => { setDragId(t.id); void (async () => { await run(() => post(`/api/one/tasks/${t.id}/move`, { status: s, index: 0 })); setDragId(null); reload() })() }} />
                </div>
              ))}
              {over?.status === col.id && over.index >= col.tasks.filter((t) => t.id !== dragId).length && <div className="one-drop-line" />}
              {!col.tasks.length && <p className="one-col-empty">{col.id === 'done' ? 'Finished work lands here 🎉' : 'Drop tasks here'}</p>}
            </div>
          </section>
        ))}
      </div>
      {!!data.docs.length && (
        <section className="k-card one-proj-docs">
          <h3>Project docs</h3>
          <div className="k-row k-wrap">{data.docs.map((d) => <Link key={d.id} to={`/docs/${d.id}`} className="k-chip">{d.icon} {d.title}</Link>)}</div>
        </section>
      )}
      <QuickAdd open={adding} onClose={() => { setAdding(false); reload() }} projectId={id} />
      {editing && <ProjectForm open project={data} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); reload() }} />}
    </div>
  )
}

/** Keyboard/touch alternative to drag-and-drop. */
function MoveMenu({ t, onMove }: { t: Task; onMove: (s: Status) => void }) {
  return (
    <select className="one-move" aria-label={`Move “${t.title}”`} value={t.status} onChange={(e) => onMove(e.target.value as Status)}>
      {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
    </select>
  )
}
