import { useState } from 'react'
import { del, get, patch, post, timeAgo } from './api.ts'
import { useSession } from './session.tsx'
import { Badge, Field, useAction, useAsync } from './primitives.tsx'
import { EmailVerification } from './Communications.tsx'

type SessionRow = { id: string; ip: string; ua: string; created_at: string; current: boolean }

export function AccountPage() {
  const { me, setMe, refresh, logout } = useSession()
  const sessions = useAsync(() => get<SessionRow[]>('/api/me/sessions'), [])
  const [name, setName] = useState(me?.name ?? '')
  const [pw, setPw] = useState({ current: '', next: '' })
  const [mfa, setMfa] = useState<{ secret: string; otpauth: string } | null>(null)
  const [code, setCode] = useState('')
  const { busy, run } = useAction()
  if (!me) return null

  return (
    <div className="k-page k-stack-lg">
      <header className="k-page-head"><div><h1>Account & security</h1><p className="k-muted">{me.email ?? me.phone} · <Badge tone="accent">{me.role}</Badge></p></div></header>
      <EmailVerification />
      <section className="k-card k-stack">
        <h3>Profile</h3>
        <form className="k-row" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await patch<{ me: typeof me }>('/api/me', { name }); setMe(r.me) }, 'Saved') }}>
          <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Name" />
          <button className="k-btn" disabled={busy}>Save</button>
        </form>
      </section>

      <section className="k-card k-stack">
        <h3>Two-step verification {me.mfaEnabled ? <Badge tone="ok">On</Badge> : <Badge tone="warn">Off</Badge>}</h3>
        <p className="k-muted">Protect your account with an authenticator app (Google Authenticator, 1Password, Authy).{me.role === 'owner' && ' Strongly recommended for the owner.'}</p>
        {!mfa && !me.mfaEnabled && <button className="k-btn" onClick={() => run(async () => setMfa(await post('/api/me/mfa/setup')))}>Set up authenticator</button>}
        {mfa && (
          <div className="k-stack">
            <p>Add this key to your authenticator app, or open the link on your phone:</p>
            <code className="k-code">{mfa.secret.match(/.{1,4}/g)?.join(' ')}</code>
            <a className="k-link" href={mfa.otpauth}>Open in authenticator</a>
            <form className="k-row" onSubmit={(e) => { e.preventDefault(); run(async () => { await post('/api/me/mfa/enable', { code }); setMfa(null); setCode(''); await refresh() }, 'Two-step verification is on') }}>
              <input className="k-otp" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" aria-label="Code" />
              <button className="k-btn k-btn-primary" disabled={busy}>Confirm</button>
            </form>
          </div>
        )}
        {me.mfaEnabled && (
          <form className="k-row" onSubmit={(e) => { e.preventDefault(); run(async () => { await post('/api/me/mfa/disable', { code }); setCode(''); await refresh() }, 'Two-step verification is off') }}>
            <input className="k-otp" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Current code" aria-label="Code" />
            <button className="k-btn k-btn-ghost" disabled={busy}>Turn off</button>
          </form>
        )}
      </section>

      <section className="k-card k-stack">
        <h3>Password</h3>
        <form className="k-grid-2" onSubmit={(e) => { e.preventDefault(); run(async () => { await post('/api/me/password', pw); setPw({ current: '', next: '' }); sessions.reload() }, 'Password changed. Other sessions were signed out.') }}>
          <Field label="Current password"><input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></Field>
          <Field label="New password"><input type="password" minLength={10} required value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></Field>
          <button className="k-btn" disabled={busy}>Update password</button>
        </form>
      </section>

      <section className="k-card k-stack">
        <h3>Active sessions</h3>
        <ul className="k-list">
          {sessions.data?.map((s) => (
            <li key={s.id} className="k-row-between">
              <span><strong>{s.ua.split(')')[0].split('(')[1] ?? 'Browser'}</strong> <span className="k-muted">· {s.ip} · {timeAgo(s.created_at)}</span> {s.current && <Badge tone="ok">This device</Badge>}</span>
              {!s.current && <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => run(async () => { await del(`/api/me/sessions/${s.id}`); sessions.reload() }, 'Signed out')}>Sign out</button>}
            </li>
          ))}
        </ul>
      </section>

      <section className="k-card k-stack">
        <h3>Your data (POPIA)</h3>
        <div className="k-row">
          <button className="k-btn k-btn-ghost" onClick={() => run(async () => {
            const data = await get('/api/me/export')
            const a = document.createElement('a')
            a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
            a.download = 'my-data.json'
            a.click()
          })}>Download my data</button>
          {me.role !== 'owner' && (
            <button className="k-btn k-btn-danger" onClick={() => confirm('Permanently delete your account? This cannot be undone.') && run(async () => { await del('/api/me'); await logout() })}>Delete account</button>
          )}
        </div>
      </section>
    </div>
  )
}
