import { useEffect, useRef, useState } from 'react'
import { useSession } from './session.tsx'

export function LogoutPage({
  appName,
  loginPath = '/login',
  homePath,
  onNavigate,
}: {
  appName: string
  loginPath?: string
  homePath?: string
  onNavigate?: (path: string) => void
}) {
  const { me, logout } = useSession()
  const [signingOut, setSigningOut] = useState(Boolean(me))
  const started = useRef(false)

  useEffect(() => {
    if (!me || started.current) return
    started.current = true
    setSigningOut(true)
    void logout().finally(() => setSigningOut(false))
  }, [me, logout])

  const go = (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate) return
    e.preventDefault()
    onNavigate(to)
  }

  return (
    <main className="k-logout-shell">
      <div className="k-logout-card">
        <span className="k-auth-app-badge">{appName}</span>
        <h1>{signingOut ? 'Signing you out…' : "You've been signed out"}</h1>
        <p className="k-auth-subtitle">
          {signingOut
            ? `Ending your ${appName} session securely.`
            : `Your ${appName} session has been closed on this device. Sign back in anytime with Google, a one-time code, or your BroCode Profile.`}
        </p>
        <div className="k-logout-actions">
          <a className="k-btn k-auth-primary-btn k-btn-block" href={loginPath} onClick={go(loginPath)}>
            Sign in again
          </a>
          {homePath && homePath !== loginPath && (
            <a className="k-btn k-auth-secondary-btn k-btn-block" href={homePath} onClick={go(homePath)}>
              Return to home
            </a>
          )}
        </div>
        <span className="k-logout-eco-tag">BroCode Intellect Ecosystem</span>
      </div>
    </main>
  )
}
