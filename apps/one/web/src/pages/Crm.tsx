import { useEffect, useState } from 'react'
import { Avatar, Badge, cx, del, Empty, Field, get, Modal, patch, post, timeAgo, useAction, useAsync, useSession } from '@kasi/ui'
import { canManage, compactRands, dueLabel, fromLocalInput, rands, STAGES, toLocalInput, useLive, usePeople, type Contact, type Stage } from '../lib.ts'
import { Link, navigate, useLocation } from '../router.tsx'
import { Skeleton } from './Skeleton.tsx'
import { InvoiceBuilder } from './Finance.tsx'

export function CrmPage() {
  const { query } = useLocation()
  const { data, loading, reload, setData } = useAsync(() => get<Contact[]>('/api/one/contacts'), [])
  const [view, setView] = useState<'board' | 'list'>('board')
  const [q, setQ] = useState('')
  const [creating, setCreating] = useState(false)
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<Stage | null>(null)
  const { run } = useAction()
  useLive(reload, ['contact'])
  useEffect(() => { if (query.get('new')) setCreating(true) }, [query])
  const list = (data ?? []).filter((c) => !q || `${c.name} ${c.company ?? ''} ${c.email ?? ''} ${c.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase()))
  const open = list.filter((c) => c.stage !== 'won' && c.stage !== 'lost').reduce((t, c) => t + c.value, 0)
  const won = list.filter((c) => c.stage === 'won').reduce((t, c) => t + c.value, 0)
  const closed = list.filter((c) => c.stage === 'won' || c.stage === 'lost').length
  const winRate = closed ? Math.round((list.filter((c) => c.stage === 'won').length / closed) * 100) : 0

  const move = async (cid: string, stage: Stage) => {
    const c = data?.find((x) => x.id === cid)
    setDrag(null); setOver(null)
    if (!c || c.stage === stage || !data) return
    setData(data.map((x) => (x.id === cid ? { ...x, stage } : x)))
    await run(() => patch(`/api/one/contacts/${cid}`, { stage }), stage === 'won' ? `🎉 Deal won — ${c.company ?? c.name}` : undefined)
  }

  return (
    <div className="k-page one-wide">
      <div className="k-page-head">
        <div><h1>Clients & pipeline</h1><p className="k-muted">{compactRands(open)} open · {compactRands(won)} won · {winRate}% win rate</p></div>
        <div className="k-row k-wrap">
          <input type="search" placeholder="Search clients…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search clients" className="one-search-input" />
          <div className="k-seg k-seg-sm" role="tablist">
            <button role="tab" aria-selected={view === 'board'} className={cx(view === 'board' && 'is-active')} onClick={() => setView('board')}>Pipeline</button>
            <button role="tab" aria-selected={view === 'list'} className={cx(view === 'list' && 'is-active')} onClick={() => setView('list')}>List</button>
          </div>
          <button className="k-btn k-btn-primary" onClick={() => setCreating(true)}>＋ Client</button>
        </div>
      </div>
      {loading && !data ? <Skeleton board /> : !data?.length ? (
        <Empty icon="🤝" title="Your pipeline is empty"><button className="k-btn k-btn-primary" onClick={() => setCreating(true)}>Add your first lead</button></Empty>
      ) : view === 'board' ? (
        <div className="one-pipeline">
          {STAGES.map((s) => {
            const items = list.filter((c) => c.stage === s.id)
            return (
              <section key={s.id} className={cx('one-stage', over === s.id && 'is-over')} style={{ ['--stage' as string]: s.color }} aria-label={`${s.label}: ${items.length}`}
                onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(s.id) } }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); if (drag) void move(drag, s.id) }}>
                <header><strong>{s.label}</strong><Badge>{items.length}</Badge><small className="k-muted">{compactRands(items.reduce((t, c) => t + c.value, 0))}</small></header>
                <div className="one-stage-body">
                  {items.map((c) => (
                    <div key={c.id} className={cx('one-deal', drag === c.id && 'is-dragging')} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', c.id); setDrag(c.id) }} onDragEnd={() => setDrag(null)}>
                      <Link to={`/crm/${c.id}`} className="one-deal-link">
                        <strong className="k-ellipsis">{c.company ?? c.name}</strong>
                        {c.company && <small className="k-muted k-ellipsis">{c.name}</small>}
                        <div className="k-row-between"><b>{rands(c.value)}</b>{c.owner_name && <Avatar name={c.owner_name} size={20} />}</div>
                        {c.follow_up_at && <small className={cx('one-due', new Date(c.follow_up_at) < new Date() && 'is-late')}>⏰ {dueLabel(c.follow_up_at)}</small>}
                      </Link>
                      <select className="one-move" aria-label={`Move ${c.name} to stage`} value={c.stage} onChange={(e) => move(c.id, e.target.value as Stage)}>
                        {STAGES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                      </select>
                    </div>
                  ))}
                  {!items.length && <p className="one-col-empty">Drop here</p>}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <section className="k-card one-table-card">
          <table className="k-table">
            <thead><tr><th>Client</th><th>Stage</th><th className="one-num">Value</th><th>Owner</th><th>Follow up</th><th>Updated</th></tr></thead>
            <tbody>{list.map((c) => (
              <tr key={c.id} className="one-click-row" onClick={() => navigate(`/crm/${c.id}`)}>
                <td><strong>{c.company ?? c.name}</strong>{c.company && <small className="k-muted"> · {c.name}</small>}</td>
                <td><span className="one-stage-pill" style={{ ['--stage' as string]: STAGES.find((s) => s.id === c.stage)?.color }}>{c.stage}</span></td>
                <td className="one-num">{rands(c.value)}</td><td>{c.owner_name ?? '—'}</td><td>{c.follow_up_at ? dueLabel(c.follow_up_at) : '—'}</td><td className="k-muted">{timeAgo(c.updated_at)}</td>
              </tr>
            ))}</tbody>
          </table>
        </section>
      )}
      {creating && <ContactForm onClose={() => { setCreating(false); if (query.get('new')) navigate('/crm', { replace: true }) }} onSaved={(c) => { setCreating(false); navigate(`/crm/${c.id}`) }} />}
    </div>
  )
}

function ContactForm({ contact, onClose, onSaved }: { contact?: Contact; onClose: () => void; onSaved: (c: Contact) => void }) {
  const people = usePeople()
  const [f, setF] = useState({
    name: contact?.name ?? '', company: contact?.company ?? '', email: contact?.email ?? '', phone: contact?.phone ?? '', stage: contact?.stage ?? 'lead' as Stage,
    value: contact ? String(contact.value / 100) : '', tags: contact?.tags.join(', ') ?? '', notes: contact?.notes ?? '', ownerId: contact?.owner_id ?? '', followUpAt: toLocalInput(contact?.follow_up_at ?? null),
  })
  const { busy, run } = useAction()
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }))
  const save = async () => {
    const body = { ...f, value: Math.round(Number(f.value || 0) * 100), tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean), ownerId: f.ownerId || null, followUpAt: fromLocalInput(f.followUpAt), company: f.company || null, phone: f.phone || null, notes: f.notes || null }
    const r = await run(() => (contact ? patch<Contact>(`/api/one/contacts/${contact.id}`, body) : post<Contact>('/api/one/contacts', body)), contact ? 'Saved' : 'Client added')
    if (r) onSaved(r)
  }
  return (
    <Modal open onClose={onClose} title={contact ? 'Edit client' : 'New client or lead'} footer={<button className="k-btn k-btn-primary" disabled={busy || !f.name.trim()} onClick={save}>{contact ? 'Save' : 'Add to pipeline'}</button>}>
      <div className="k-stack">
        <div className="k-grid-2">
          <Field label="Contact name"><input autoFocus value={f.name} onChange={set('name')} placeholder="Thabo Mokoena" /></Field>
          <Field label="Company"><input value={f.company} onChange={set('company')} placeholder="Ubuntu Bakery" /></Field>
          <Field label="Email"><input type="email" value={f.email} onChange={set('email')} /></Field>
          <Field label="Phone"><input type="tel" value={f.phone} onChange={set('phone')} placeholder="+27 82 …" /></Field>
          <Field label="Stage"><select value={f.stage} onChange={set('stage')}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
          <Field label="Deal value (R)"><input type="number" min={0} value={f.value} onChange={set('value')} /></Field>
          <Field label="Owner"><select value={f.ownerId} onChange={set('ownerId')}><option value="">Me</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
          <Field label="Follow up"><input type="datetime-local" value={f.followUpAt} onChange={set('followUpAt')} /></Field>
        </div>
        <Field label="Tags" hint="Comma separated"><input value={f.tags} onChange={set('tags')} placeholder="retail, referral" /></Field>
        <Field label="Notes"><textarea rows={3} value={f.notes} onChange={set('notes')} /></Field>
      </div>
    </Modal>
  )
}

type ContactDetail = Contact & {
  activity: { id: string; kind: string; body: string; actor_name: string | null; created_at: string }[]
  projects: { id: string; name: string; color: string; status: string }[]
  invoices?: { id: string; kind: string; number: string; status: string; total: number; issue_date: string }[]
  docs: { id: string; title: string; icon: string }[]
}
const ACT_ICON: Record<string, string> = { note: '📝', call: '📞', email: '✉️', meeting: '🤝', stage: '➡️', created: '✨', finance: '🧾' }

export function ContactPage({ id }: { id: string }) {
  const { me, can } = useSession()
  const { data: c, reload, error } = useAsync(() => get<ContactDetail>(`/api/one/contacts/${id}`), [id])
  const [editing, setEditing] = useState(false)
  const [quote, setQuote] = useState(false)
  const [kind, setKind] = useState<'note' | 'call' | 'email' | 'meeting'>('note')
  const [body, setBody] = useState('')
  const { busy, run } = useAction()
  useLive((e) => { if (e.type === 'changed' && e.id === id) reload() }, ['contact'])
  if (error) return <div className="k-page"><Empty icon="🔍" title="Client not found"><Link to="/crm" className="k-btn">Back to pipeline</Link></Empty></div>
  if (!c) return <div className="k-page"><Skeleton rows={6} /></div>
  const stageIdx = STAGES.findIndex((s) => s.id === c.stage)
  const log = async () => {
    if (!body.trim()) return
    const r = await run(() => post(`/api/one/contacts/${id}/activity`, { kind, body }), 'Logged')
    if (r) { setBody(''); reload() }
  }
  return (
    <div className="k-page">
      <Link to="/crm" className="k-fine one-back">← Pipeline</Link>
      <section className="one-contact-head">
        <Avatar name={c.company ?? c.name} size={64} />
        <div className="one-contact-main">
          <h1>{c.company ?? c.name}</h1>
          <p className="k-muted">{c.company ? `${c.name} · ` : ''}{c.email ?? 'no email'}{c.phone ? ` · ${c.phone}` : ''}</p>
          <div className="k-row k-wrap">{c.tags.map((t) => <span key={t} className="one-tag">#{t}</span>)}{c.owner_name && <small className="k-muted">Owner: {c.owner_name}</small>}</div>
        </div>
        <div className="k-row k-wrap">
          {c.email && <a className="k-btn k-btn-soft k-btn-sm" href={`mailto:${c.email}`}>✉️ Email</a>}
          {c.phone && <a className="k-btn k-btn-soft k-btn-sm" href={`tel:${c.phone.replace(/\s/g, '')}`}>📞 Call</a>}
          {canManage(me) && can('invoices') && <button className="k-btn k-btn-soft k-btn-sm" onClick={() => setQuote(true)}>🧾 Quote</button>}
          <button className="k-btn k-btn-ghost k-btn-sm" onClick={() => setEditing(true)}>Edit</button>
          {canManage(me) && <button className="k-icon-btn" aria-label="Delete client" onClick={() => confirm(`Delete ${c.name}?`) && run(() => del(`/api/one/contacts/${id}`), 'Deleted').then((r) => r && navigate('/crm'))}>🗑</button>}
        </div>
      </section>
      <div className="one-stagebar" role="radiogroup" aria-label="Deal stage">
        {STAGES.map((s, i) => (
          <button key={s.id} role="radio" aria-checked={c.stage === s.id} className={cx(i <= stageIdx && c.stage !== 'lost' && 'is-past', c.stage === s.id && 'is-active', s.id === 'lost' && 'is-lost')}
            style={{ ['--stage' as string]: s.color }} disabled={busy}
            onClick={() => run(() => patch(`/api/one/contacts/${id}`, { stage: s.id }), s.id === 'won' ? '🎉 Deal won!' : `Moved to ${s.label}`).then(reload)}>{s.label}</button>
        ))}
      </div>
      <div className="one-contact-grid">
        <section className="k-card k-stack">
          <h3>Log activity</h3>
          <div className="k-row k-wrap">{(['note', 'call', 'email', 'meeting'] as const).map((k) => <button key={k} className={cx('k-chip', kind === k && 'is-active')} aria-pressed={kind === k} onClick={() => setKind(k)}>{ACT_ICON[k]} {k}</button>)}</div>
          <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} aria-label="Activity details" placeholder={kind === 'call' ? 'Spoke to Thabo — wants a revised quote by Friday' : 'What happened?'} />
          <button className="k-btn k-btn-primary" disabled={busy || !body.trim()} onClick={log}>Log {kind}</button>
          <ul className="one-timeline">
            {c.activity.map((a) => (
              <li key={a.id}><span aria-hidden>{ACT_ICON[a.kind] ?? '•'}</span><div><p>{a.body}</p><small className="k-muted">{a.actor_name ?? 'ONE'} · {timeAgo(a.created_at)}</small></div></li>
            ))}
          </ul>
        </section>
        <aside className="k-stack">
          <section className="k-card">
            <h3>Deal</h3>
            <p className="k-big">{rands(c.value)}</p>
            {c.follow_up_at && <p className="k-muted">⏰ Follow up {dueLabel(c.follow_up_at)}</p>}
            {c.notes && <p className="one-notes">{c.notes}</p>}
          </section>
          <section className="k-card">
            <h3>Projects</h3>
            {!c.projects.length ? <p className="k-fine">No projects yet.</p> : <ul className="k-list">{c.projects.map((p) => <li key={p.id}><Link to={`/projects/${p.id}`} className="one-proj-pill"><i style={{ background: p.color }} />{p.name}</Link></li>)}</ul>}
          </section>
          {c.invoices && <section className="k-card">
            <h3>Quotes & invoices</h3>
            {!c.invoices.length ? <p className="k-fine">Nothing billed yet.</p> : (
              <ul className="k-list">{c.invoices.map((i) => <li key={i.id}><Link to={`/finance/${i.id}`} className="one-follow"><span>{i.number}</span><span className="k-row"><Badge tone={i.status === 'paid' || i.status === 'accepted' ? 'ok' : 'neutral'}>{i.status}</Badge><b>{rands(i.total)}</b></span></Link></li>)}</ul>
            )}
          </section>}
          {!!c.docs.length && <section className="k-card"><h3>Docs</h3><div className="k-row k-wrap">{c.docs.map((d) => <Link key={d.id} to={`/docs/${d.id}`} className="k-chip">{d.icon} {d.title}</Link>)}</div></section>}
        </aside>
      </div>
      {editing && <ContactForm contact={c} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); reload() }} />}
      {quote && <InvoiceBuilder kind="quote" customerId={c.id} onClose={() => setQuote(false)} onSaved={(i) => navigate(`/finance/${i.id}`)} />}
    </div>
  )
}
