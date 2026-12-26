import { useEffect, useRef, useState } from 'react'
import { Avatar, Badge, cx, del, get, patch, post, Spinner, timeAgo, useAction, useSession } from '@kasi/ui'
import { renderMarkdown } from '../../../shared/markdown.ts'
import { fromLocalInput, PRIORITY, STATUSES, toLocalInput, useLive, usePeople, type Priority, type Task } from '../lib.ts'
import { Link } from '../router.tsx'

type Comment = { id: string; author_id: string | null; author_name: string | null; author_avatar: string | null; body: string; created_at: string }
type Full = Task & { commentList: Comment[] }

export function TaskDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const [t, setT] = useState<Full | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const people = usePeople()
  const { run, busy } = useAction()
  const load = () => get<Full>(`/api/one/tasks/${id}`).then((x) => { setT(x); setErr(null) }).catch((e: Error) => setErr(e.message))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load() }, [id])
  useLive((e) => { if (e.type === 'changed' && e.id === id) void load() }, ['task'])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open], .k-palette-backdrop')) onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const save = async (body: Record<string, unknown>) => {
    const x = await run(() => patch<Task>(`/api/one/tasks/${id}`, body))
    if (x && t) setT({ ...t, ...x })
  }

  return (
    <div className="one-drawer-backdrop" onClick={onClose}>
      <aside className="one-drawer" role="dialog" aria-modal="true" aria-label="Task details" onClick={(e) => e.stopPropagation()}>
        <div className="one-drawer-head">
          {t?.project_name ? <Link to={`/projects/${t.project_id}`} className="one-proj-pill"><i style={{ background: t.project_color ?? undefined }} />{t.project_name}</Link> : <span className="k-muted">No project</span>}
          <div className="k-row">
            {t && <button className="k-icon-btn" aria-label="Delete task" title="Delete" onClick={() => { if (confirm('Delete this task?')) void run(() => del(`/api/one/tasks/${id}`), 'Task deleted').then((r) => r && onClose()) }}>🗑</button>}
            <button className="k-icon-btn" aria-label="Close" onClick={onClose}>✕</button>
          </div>
        </div>
        {err && <div className="one-drawer-body"><p className="k-muted">{err}</p></div>}
        {!t && !err && <div className="one-drawer-body k-center"><Spinner /></div>}
        {t && (
          <div className="one-drawer-body">
            {t.source === 'gaia' && <div className="one-gaia-note">🛡️ Opened automatically by GAIA monitoring. Resolve the incident in GAIA and this task closes itself.</div>}
            <TitleInput key={t.id + t.updated_at} value={t.title} onSave={(title) => save({ title })} />
            <div className="one-seg" role="radiogroup" aria-label="Status">
              {STATUSES.map((s) => (
                <button key={s.id} role="radio" aria-checked={t.status === s.id} className={cx(t.status === s.id && 'is-active', `is-${s.id}`)} disabled={busy}
                  onClick={() => save({ status: s.id })}>{s.icon} {s.label}</button>
              ))}
            </div>
            <div className="one-props">
              <label>Assignee
                <select value={t.assignee_id ?? ''} onChange={(e) => save({ assigneeId: e.target.value || null })}>
                  <option value="">Unassigned</option>
                  {people.map((p) => <option key={p.id} value={p.id}>{p.name}{p.bot ? ' (demo)' : ''}</option>)}
                </select>
              </label>
              <label>Priority
                <select value={t.priority} onChange={(e) => save({ priority: e.target.value as Priority })}>
                  {(Object.keys(PRIORITY) as Priority[]).map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
                </select>
              </label>
              <label>Due
                <input type="datetime-local" value={toLocalInput(t.due_at)} onChange={(e) => save({ dueAt: fromLocalInput(e.target.value) })} />
              </label>
              <label>Tags
                <input key={t.tags.join()} defaultValue={t.tags.join(', ')} placeholder="sales, design" onBlur={(e) => {
                  const tags = e.target.value.split(',').map((x) => x.trim().replace(/^#/, '')).filter(Boolean)
                  if (tags.join() !== t.tags.join()) void save({ tags })
                }} />
              </label>
            </div>
            <DescriptionEditor key={`d${t.id}`} value={t.description} onSave={(description) => save({ description })} />
            <Comments task={t} onPosted={load} />
            <p className="k-fine">Created {timeAgo(t.created_at)}{t.completed_at ? ` · completed ${timeAgo(t.completed_at)}` : ''} · via {t.source}</p>
          </div>
        )}
      </aside>
    </div>
  )
}

function TitleInput({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(value)
  return <input className="one-title-input" aria-label="Task title" value={v} onChange={(e) => setV(e.target.value)}
    onBlur={() => v.trim() && v !== value && onSave(v.trim())} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
}

function DescriptionEditor({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [edit, setEdit] = useState(false)
  const [v, setV] = useState(value)
  if (edit) {
    return (
      <div className="k-stack">
        <textarea rows={6} autoFocus aria-label="Description" value={v} onChange={(e) => setV(e.target.value)} placeholder="Add details, checklists (- [ ] item), links…" />
        <div className="k-row"><button className="k-btn k-btn-primary k-btn-sm" onClick={() => { onSave(v); setEdit(false) }}>Save</button><button className="k-btn k-btn-ghost k-btn-sm" onClick={() => { setV(value); setEdit(false) }}>Cancel</button></div>
      </div>
    )
  }
  return (
    <button className="one-desc" onClick={() => setEdit(true)} aria-label="Edit description">
      {value.trim() ? <div className="one-md" dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }} /> : <span className="k-muted">＋ Add a description…</span>}
    </button>
  )
}

function Comments({ task, onPosted }: { task: Full; onPosted: () => void }) {
  const { me } = useSession()
  const people = usePeople()
  const [body, setBody] = useState('')
  const [mention, setMention] = useState<string | null>(null)
  const ref = useRef<HTMLTextAreaElement>(null)
  const { busy, run } = useAction()
  const matches = mention !== null ? people.filter((p) => p.id !== me?.id && p.name.toLowerCase().includes(mention.toLowerCase())).slice(0, 5) : []
  const onChange = (v: string) => {
    setBody(v)
    const caret = ref.current?.selectionStart ?? v.length
    const m = v.slice(0, caret).match(/(?:^|\s)@([\w.-]*)$/)
    setMention(m ? m[1] : null)
  }
  const pick = (name: string) => {
    const handle = name.split(' ')[0].toLowerCase()
    const caret = ref.current?.selectionStart ?? body.length
    const before = body.slice(0, caret).replace(/@([\w.-]*)$/, `@${handle} `)
    setBody(before + body.slice(caret))
    setMention(null)
    ref.current?.focus()
  }
  const send = async () => {
    if (!body.trim()) return
    const r = await run(() => post<{ mentioned: string[] }>(`/api/one/tasks/${task.id}/comments`, { body }))
    if (r) { setBody(''); onPosted() }
  }
  return (
    <section className="one-comments" aria-label="Comments">
      <h3>Discussion <Badge>{task.commentList.length}</Badge></h3>
      <ul className="k-list">
        {task.commentList.map((c) => (
          <li key={c.id} className="one-comment">
            <Avatar name={c.author_name ?? 'System'} src={c.author_avatar} size={28} />
            <div><div className="k-row"><strong>{c.author_name ?? 'System'}</strong><small className="k-muted">{timeAgo(c.created_at)}</small></div>
              <div className="one-md" dangerouslySetInnerHTML={{ __html: renderMarkdown(c.body) }} /></div>
          </li>
        ))}
      </ul>
      <div className="one-composer">
        <textarea ref={ref} rows={2} value={body} aria-label="Write a comment" placeholder="Comment… type @ to mention a teammate (they get a chat message)"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (matches.length && (e.key === 'Enter' || e.key === 'Tab')) { e.preventDefault(); pick(matches[0].name); return }
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void send()
          }} />
        {!!matches.length && (
          <ul className="one-mention-list" role="listbox" aria-label="Mention a teammate">
            {matches.map((p) => <li key={p.id}><button onMouseDown={(e) => { e.preventDefault(); pick(p.name) }}><Avatar name={p.name} src={p.avatar} size={22} online={p.online} />{p.name}</button></li>)}
          </ul>
        )}
        <button className="k-btn k-btn-primary k-btn-sm" disabled={busy || !body.trim()} onClick={send}>Comment</button>
      </div>
    </section>
  )
}
