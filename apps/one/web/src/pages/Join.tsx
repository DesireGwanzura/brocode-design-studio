import { useState } from 'react'
import { ApiError, Avatar, get, post, Spinner, useAction, useAsync, useSession } from '@kasi/ui'

type Preview = { workspace: string; invitedBy: string; role: string; emailLocked: boolean; members: number }

/** Accept a workspace invite: /join/:code. */
export function JoinPage({ code, onDone }: { code: string; onDone: () => void }) {
  const { me, logout } = useSession()
  const { data, error, loading } = useAsync(() => get<Preview>(`/api/one/join/${encodeURIComponent(code)}`), [code])
  const [needsDiscard, setNeedsDiscard] = useState<string | null>(null)
  const { busy, run } = useAction()
  const leave = (to = '/') => { onDone(); location.assign(to) }
  const accept = async (discardPersonal = false) => {
    try {
      await post(`/api/one/join/${encodeURIComponent(code)}`, { discardPersonal })
      leave('/?joined=1')
    } catch (e) {
      if (e instanceof ApiError && e.code === 'has_data') setNeedsDiscard(e.message)
      else await run(() => Promise.reject(e))
    }
  }
  return (
    <div className="one-join">
      <div className="k-card one-join-card">
        <span className="one-logo one-logo-lg" aria-hidden>1</span>
        {loading ? <Spinner /> : error ? (
          <>
            <h1>Invite unavailable</h1>
            <p className="k-muted">{error.message}</p>
            <button className="k-btn k-btn-primary" onClick={() => leave()}>Go to my workspace</button>
          </>
        ) : data && (
          <>
            <p className="k-muted">{data.invitedBy} invited you to join</p>
            <h1>{data.workspace}</h1>
            <p className="k-muted">{data.members} member{data.members === 1 ? '' : 's'} · you'll join as <strong>{data.role}</strong></p>
            <div className="one-join-you"><Avatar name={me?.name ?? '?'} size={32} /><span>Signed in as <strong>{me?.email ?? me?.name}</strong></span></div>
            {needsDiscard ? (
              <div className="one-join-warn" role="alert">
                <p>⚠️ {needsDiscard} Your teammates' workspace will become your home.</p>
                <div className="k-row"><button className="k-btn k-btn-danger" disabled={busy} onClick={() => accept(true)}>Remove my data & join</button><button className="k-btn k-btn-ghost" onClick={() => setNeedsDiscard(null)}>Cancel</button></div>
              </div>
            ) : (
              <button className="k-btn k-btn-primary k-btn-block" disabled={busy} onClick={() => accept(false)}>Join {data.workspace}</button>
            )}
            <div className="k-row" style={{ justifyContent: 'center' }}>
              <button className="k-link" onClick={() => leave()}>Not now</button>
              <span className="k-muted">·</span>
              <button className="k-link" onClick={() => void logout()}>Use a different account</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
