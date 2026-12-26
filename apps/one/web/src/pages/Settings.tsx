import { useEffect, useState, type ReactNode } from 'react'
import { Badge, del, Field, get, patch, post, timeAgo, useAction, useAsync, useSession, useToast } from '@kasi/ui'
import { canManage, type Person } from '../lib.ts'

type Workspace = { account: { id: string; name: string; created_at: string; owner_id: string }; role: string; plan: { name: string }; seats: { used: number; limit: number | null }; counts: Record<string, number> }
type Invite = { id: string; code: string; email: string | null; role: string; created_at: string; expires_at: string; url: string }
type DriveManifest = { version: string; standard: string; apps: { app: string; driveScope: string; permissions: string; allowedOperations: string[]; userCommunication: string[]; ecosystemLinks: string[] }[] }

export function SettingsPage({ account }: { account: ReactNode }) {
  const { me, can } = useSession()
  const toast = useToast()
  const ws = useAsync(() => get<Workspace>('/api/one/workspace'), [])
  const manifest = useAsync(() => get<DriveManifest>('/api/ecosystem/drive-manifest'), [])
  const manager = canManage(me)
  const admin = me?.accountRole === 'admin'
  const invites = useAsync(() => (manager ? get<Invite[]>('/api/one/invites') : Promise.resolve([])), [manager])
  const people = useAsync(() => get<Person[]>('/api/one/people'), [])
  const self = people.data?.find((p) => p.id === me?.id)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('member')
  const [profile, setProfile] = useState({ title: '', department: '', phone: '' })
  const { busy, run } = useAction()
  useEffect(() => { if (ws.data) setName(ws.data.account.name) }, [ws.data])
  useEffect(() => { if (self) setProfile({ title: self.title ?? '', department: self.department ?? '', phone: self.phone ?? '' }) }, [self])
  useEffect(() => { if (location.hash === '#invites') setTimeout(() => document.getElementById('invites')?.scrollIntoView({ behavior: 'smooth' }), 200) }, [])

  const copy = async (url: string) => {
    try { await navigator.clipboard.writeText(url); toast('Invite link copied', 'ok') } catch { prompt('Copy this invite link', url) }
  }
  const createInvite = async () => {
    const r = await run(() => post<Invite>('/api/one/invites', { email, role }), email ? `Invite emailed to ${email}` : 'Invite link created')
    if (r) { setEmail(''); invites.reload(); if (!email) void copy(r.url) }
  }
  const w = ws.data
  return (
    <div className="k-page one-settings">
      <div className="k-page-head"><div><h1>Settings</h1><p className="k-muted">Workspace, team invites and your profile.</p></div></div>

      <section className="k-card k-stack">
        <div className="k-row-between"><h3>Workspace</h3>{w && <Badge tone="accent">{w.plan.name} plan</Badge>}</div>
        <div className="k-row">
          <input value={name} onChange={(e) => setName(e.target.value)} disabled={!admin} aria-label="Workspace name" />
          {admin && <button className="k-btn k-btn-primary" disabled={busy || name.trim().length < 2 || name === w?.account.name} onClick={() => run(() => patch('/api/one/workspace', { name }), 'Workspace renamed').then(ws.reload)}>Save</button>}
        </div>
        {w && (
          <div className="one-ws-stats">
            <div><strong>{w.seats.used}{w.seats.limit !== null && w.seats.limit >= 0 ? ` / ${w.seats.limit}` : ''}</strong><small>seats</small></div>
            <div><strong>{w.counts.projects}</strong><small>projects</small></div>
            <div><strong>{w.counts.tasks}</strong><small>tasks</small></div>
            <div><strong>{w.counts.contacts}</strong><small>clients</small></div>
            <div><strong>{w.counts.documents}</strong><small>docs</small></div>
          </div>
        )}
        <div className="k-row k-wrap">
          {admin && can('audit_export') && <a className="k-btn k-btn-ghost k-btn-sm" href="/api/one/activity/export">⬇ Export activity (CSV)</a>}
          {w && w.seats.used > 1 && <button className="k-btn k-btn-ghost k-btn-sm one-danger" onClick={() => confirm('Leave this workspace? You will get a fresh personal workspace.') && run(() => post('/api/one/workspace/leave', {}), 'You left the workspace').then((r) => r && location.assign('/'))}>Leave workspace</button>}
        </div>
      </section>

      <section className="k-card k-stack" id="invites">
        <h3>🎟️ Invite teammates</h3>
        {!manager ? <p className="k-muted">Ask an admin or manager for an invite link.</p> : (
          <>
            <p className="k-muted">Invitees sign up or sign in with any method, then join this workspace. Links expire in 7 days.</p>
            <div className="one-invite-form">
              <input type="email" placeholder="teammate@company.co.za (optional)" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Invitee email" />
              <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role"><option value="member">Member</option><option value="manager">Manager</option>{admin && <option value="admin">Admin</option>}</select>
              <button className="k-btn k-btn-primary" disabled={busy} onClick={createInvite}>{email ? 'Send invite' : 'Create link'}</button>
            </div>
            {w && w.seats.limit !== null && w.seats.limit >= 0 && w.seats.used >= w.seats.limit && <p className="k-fine one-late">All {w.seats.limit} seats are used — upgrade to add more people.</p>}
            {!!invites.data?.length && (
              <ul className="k-list one-invites">
                {invites.data.map((i) => (
                  <li key={i.id}>
                    <span className="k-ellipsis"><strong>{i.email ?? 'Shareable link'}</strong> <small className="k-muted">· {i.role} · expires {timeAgo(i.expires_at).replace(' ago', '')}</small></span>
                    <code className="k-ellipsis one-invite-url">{i.url}</code>
                    <button className="k-btn k-btn-sm k-btn-soft" onClick={() => copy(i.url)}>Copy</button>
                    <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => run(() => del(`/api/one/invites/${i.id}`), 'Invite revoked').then(invites.reload)}>Revoke</button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      <section className="k-card k-stack">
        <h3>Your profile in this workspace</h3>
        <div className="k-grid-2">
          <Field label="Job title"><input value={profile.title} onChange={(e) => setProfile({ ...profile, title: e.target.value })} placeholder="Designer" /></Field>
          <Field label="Department"><input value={profile.department} onChange={(e) => setProfile({ ...profile, department: e.target.value })} placeholder="Studio" /></Field>
          <Field label="Phone"><input type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Field>
        </div>
        <div><button className="k-btn k-btn-primary" disabled={busy || !me} onClick={() => run(() => patch(`/api/one/people/${me!.id}`, profile), 'Profile saved')}>Save profile</button></div>
      </section>

      <section className="k-card k-stack" id="drive-permissions">
        <div className="k-row-between"><h3>Drive Folders, Permissions &amp; Ecosystem Data Flow</h3><Badge tone="accent">{manifest.data?.standard ?? 'STD-SEC-001'}</Badge></div>
        <p className="k-muted">Read-only manifest showing which Google Drive folder each ecosystem app accesses, allowed operations, and cross-service communication.</p>
        <div className="k-table-scroll">
          <table className="k-table">
            <thead><tr><th>App</th><th>Drive Scope</th><th>Permissions</th><th>User &amp; Ecosystem Flow</th></tr></thead>
            <tbody>
              {(manifest.data?.apps ?? []).map((a) => (
                <tr key={a.app}>
                  <td><strong>{a.app}</strong></td>
                  <td>{a.driveScope}</td>
                  <td><small>{a.permissions}</small></td>
                  <td><small>{a.userCommunication.join(' · ')}<br /><span className="k-muted">{a.ecosystemLinks.join(' · ')}</span></small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="one-account">{account}</div>
    </div>
  )
}
