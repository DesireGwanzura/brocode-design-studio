import { useEffect, useState } from 'react'
import { Avatar, Badge, cx, del, Empty, get, patch, timeAgo, useAction, useAsync, useCalls, useSession } from '@kasi/ui'
import { useLive, type Person } from '../lib.ts'
import { Link, useLocation } from '../router.tsx'
import { chatWith } from './Chat.tsx'
import { Skeleton } from './Skeleton.tsx'

const ROLE_TONE: Record<string, 'accent' | 'ok' | 'neutral'> = { admin: 'accent', manager: 'ok', member: 'neutral' }

export function PeoplePage() {
  const { me, can, rt } = useSession()
  const { startCall } = useCalls()
  const { query } = useLocation()
  const { data, loading, reload, setData } = useAsync(() => get<Person[]>('/api/one/people'), [])
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const { run, busy } = useAction()
  useLive(reload, ['people'])
  // Presence comes over the socket; patch it in without refetching.
  useEffect(() => rt.on('presence', (m) => {
    const { userId, online } = m as unknown as { userId: string; online: boolean }
    setData((d) => d?.map((p) => (p.id === userId ? { ...p, online } : p)) ?? d)
  }), [rt, setData])
  const isAdmin = me?.accountRole === 'admin'
  const focus = query.get('u')
  const list = (data ?? []).filter((p) => !q || `${p.name} ${p.email ?? ''} ${p.title ?? ''} ${p.department ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const online = (data ?? []).filter((p) => p.online || p.bot).length
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <div className="k-page one-wide">
      <div className="k-page-head">
        <div><h1>People</h1><p className="k-muted">{data ? `${data.length} in your workspace · ${online} available` : 'Your team'}</p></div>
        <div className="k-row k-wrap">
          <input type="search" placeholder="Search people…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" className="one-search-input" />
          <Link to="/settings#invites" className="k-btn k-btn-primary">🎟️ Invite</Link>
        </div>
      </div>
      {sel.length > 0 && (
        <div className="one-selbar" role="region" aria-label="Group actions">
          <span><strong>{sel.length}</strong> selected</span>
          <button className="k-btn k-btn-sm k-btn-primary" disabled={!can('video_calls') || busy} onClick={() => run(() => startCall(sel, 'video'))}>🎥 Group video</button>
          <button className="k-btn k-btn-sm k-btn-soft" disabled={!can('calls') || busy} onClick={() => run(() => startCall(sel, 'audio'))}>📞 Group call</button>
          <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => setSel([])}>Clear</button>
        </div>
      )}
      {loading && !data ? <Skeleton cards={6} /> : !list.length ? <Empty icon="🔍" title="No one matches" /> : (
        <div className="one-people">
          {list.map((p) => {
            const self = p.id === me?.id
            return (
              <article key={p.id} className={cx('one-person', focus === p.id && 'is-focus', sel.includes(p.id) && 'is-selected')}>
                {!self && <input type="checkbox" className="one-person-check" aria-label={`Select ${p.name}`} checked={sel.includes(p.id)} onChange={() => toggle(p.id)} />}
                <Avatar name={p.name} src={p.avatar} size={56} online={p.online || p.bot} />
                <h3>{p.name}{self && <small className="k-muted"> (you)</small>}</h3>
                <p className="k-muted k-ellipsis">{p.title ?? (p.bot ? 'Demo teammate' : p.email)}</p>
                <div className="k-row k-wrap one-person-tags">
                  <Badge tone={ROLE_TONE[p.role] ?? 'neutral'}>{p.role}</Badge>
                  {p.department && <Badge>{p.department}</Badge>}
                  {p.bot && <Badge tone="warn">demo bot</Badge>}
                </div>
                <small className="k-fine">{p.online || p.bot ? '🟢 Available' : p.last_seen_at ? `Last seen ${timeAgo(p.last_seen_at)}` : 'Offline'} · {p.openTasks} open task{p.openTasks === 1 ? '' : 's'}</small>
                {!self && (
                  <div className="one-person-actions">
                    <button className="k-btn k-btn-sm k-btn-soft" onClick={() => run(() => chatWith(p.id))} aria-label={`Chat with ${p.name}`}>💬 Chat</button>
                    <button className="k-btn k-btn-sm k-btn-ghost" disabled={!can('calls')} title={can('calls') ? `Call ${p.name}` : 'Calls are on Business'} onClick={() => run(() => startCall([p.id], 'audio'))} aria-label={`Call ${p.name}`}>📞</button>
                    <button className="k-btn k-btn-sm k-btn-ghost" disabled={!can('video_calls')} title={can('video_calls') ? `Video call ${p.name}` : 'Video is on Business'} onClick={() => run(() => startCall([p.id], 'video'))} aria-label={`Video call ${p.name}`}>🎥</button>
                  </div>
                )}
                {isAdmin && !self && (
                  <div className="one-person-admin">
                    <select aria-label={`Role for ${p.name}`} value={p.role} onChange={(e) => run(() => patch(`/api/one/people/${p.id}`, { role: e.target.value }), 'Role updated').then(reload)}>
                      <option value="member">Member</option><option value="manager">Manager</option><option value="admin">Admin</option>
                    </select>
                    <button className="k-link one-danger" onClick={() => confirm(`Remove ${p.name} from the workspace?`) && run(() => del(`/api/one/people/${p.id}`), 'Removed').then(reload)}>Remove</button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
      {!can('calls') && <p className="k-fine one-mt">📞 Voice calls, 🎥 group video and 👥 group chats unlock on the Business plan — <Link to="/billing" className="k-link">start a free trial</Link>.</p>}
    </div>
  )
}
