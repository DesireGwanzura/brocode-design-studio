import { Avatar, Badge, ChatPanel, get, openChatWith, useAction, useAsync, useCalls, useSession } from '@kasi/ui'
import { Link } from '../router.tsx'
import { Skeleton } from '../lib.tsx'
import type { TeamMember } from '../types.ts'

export function TeamPage() {
  const { can } = useSession()
  const { startCall } = useCalls()
  const team = useAsync(() => get<TeamMember[]>('/api/team'), [])
  const { busy, run } = useAction()
  const others = team.data?.filter((m) => !m.you) ?? []

  if (!can('chat')) return (
    <div className="k-page">
      <div className="k-page-head"><div><h1>Team chat</h1></div></div>
      <div className="g-locked">
        <span aria-hidden="true">💬</span>
        <h2>Incident chat &amp; war-room calls</h2>
        <p className="k-muted">Discuss incidents with your team, open a war room from any incident and jump on a call. Available on Team and Scale.</p>
        <Link className="k-btn k-btn-primary" to="/billing">See plans</Link>
      </div>
    </div>
  )

  return (
    <div className="k-page g-team">
      <div className="k-page-head"><div><h1>Team chat</h1><p className="k-muted">Incident war rooms show up here as group conversations.</p></div></div>
      <div className="g-team-grid">
        <aside className="k-card g-people">
          <h3>People</h3>
          {!team.data ? <Skeleton rows={3} /> : !others.length ? <p className="k-muted g-small">You're the only one here. Teammates who join your workspace appear here.</p> : (
            <ul>
              {others.map((m) => (
                <li key={m.id}>
                  <Avatar name={m.name} src={m.avatar} size={32} online={m.online} />
                  <div><b>{m.name}</b><span className="k-muted g-small">{m.role === 'owner' ? 'Platform owner' : m.accountRole}</span></div>
                  <span className="g-grow" />
                  <button className="k-icon-btn" aria-label={`Message ${m.name}`} title="Message" disabled={busy} onClick={() => run(() => openChatWith(m.id))}>💬</button>
                  {can('calls') && <button className="k-icon-btn" aria-label={`Call ${m.name}`} title="Call" disabled={busy} onClick={() => run(() => startCall([m.id], 'audio'))}>📞</button>}
                </li>
              ))}
            </ul>
          )}
          {team.data?.some((m) => m.role === 'owner' && !m.you) && <Badge tone="accent">Platform owner reachable</Badge>}
        </aside>
        <ChatPanel title="Conversations" emptyHint="Open a war room from an incident or message a teammate." />
      </div>
    </div>
  )
}
