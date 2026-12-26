import { useEffect, useState } from 'react'
import { Announcement, AuthScreen, BlockedScreen, LogoutPage, UpgradePrompt, useSession, type AuthBrand } from '@kasi/ui'
import { navigate, useLocation } from './router.tsx'
import { Shell } from './Shell.tsx'
import { JoinPage } from './pages/Join.tsx'
import { EcosystemAdminPanel } from './EcosystemAdminPanel.tsx'

export const BRAND: AuthBrand = {
  logo: <img src="/icons/app.svg" alt="" width={36} height={36} style={{ borderRadius: 10, display: 'block' }} aria-hidden="true" />,
  name: 'ONE',
  tagline: 'Your whole business in one calm workspace — chat, calls, projects, clients and cash.',
  highlights: [
    { icon: '💬', title: 'Team chat & calls', text: 'Direct and group chats, voice calls to anyone and group video meetings.' },
    { icon: '✅', title: 'Projects that move', text: 'Kanban boards, smart quick-add and @mentions that actually notify people.' },
    { icon: '💸', title: 'Quotes to cash', text: 'CRM pipeline, VAT-ready invoices and a live cashflow view in Rand.' },
    { icon: '🛡️', title: 'Watched by GAIA', text: 'Incidents from GAIA land as tasks and war-room chats automatically.' },
  ],
  roleLabels: { member: 'Team member' },
}

const JOIN_KEY = 'one:join'

export function App() {
  const { me, loading } = useSession()
  const { path } = useLocation()

  // Remember an invite code across the sign-in / sign-up round trip.
  const joinCode = path.startsWith('/join/') ? path.slice(6) : null
  useEffect(() => { if (joinCode) try { localStorage.setItem(JOIN_KEY, joinCode) } catch { /* ignore */ } }, [joinCode])
  const [pending, setPending] = useState<string | null>(() => { try { return localStorage.getItem(JOIN_KEY) } catch { return null } })
  useEffect(() => {
    if (me && pending && !joinCode) navigate(`/join/${pending}`, { replace: true })
  }, [me, pending, joinCode])

  if (loading) return (
    <div className="one-boot bc-boot-stage">
      <div className="bc-loader-frame">
        <svg width="68" height="68" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs><linearGradient id="oneBootG" x1="12" y1="14" x2="52" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.52" /><stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.16" /></linearGradient></defs>
          <g className="bc-anim-one-out"><path d="M13 42L32 52L51 42" stroke="#E6C987" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" /></g>
          <g className="bc-anim-one-s2"><path d="M13 33L32 43L51 33" stroke="#A78BFA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></g>
          <g className="bc-anim-one-s1"><path d="M32 14L51 24L32 34L13 24L32 14Z" fill="url(#oneBootG)" stroke="#C4B5FD" strokeWidth="2.3" strokeLinejoin="round" /></g>
          <g className="bc-anim-one-in"><path d="M32 14L51 24L32 34L13 24L32 14Z" fill="rgba(221,214,254,0.34)" stroke="#EDE9FE" strokeWidth="2.2" strokeLinejoin="round" /></g>
        </svg>
      </div>
      <div className="bc-loader-label">ONE Workspace</div>
    </div>
  )
  if (path === '/logout') return <LogoutPage appName="ONE" loginPath="/" onNavigate={(to) => navigate(to)} />
  if (!me) {
    return (
      <>
        {joinCode && <div className="one-join-banner" role="status">🎟️ You were invited to a workspace on ONE. Sign in or create an account to accept.</div>}
        <AuthScreen brand={BRAND} />
      </>
    )
  }
  if (me.accountStatus === 'blocked') return <BlockedScreen />
  const done = () => { try { localStorage.removeItem(JOIN_KEY) } catch { /* ignore */ } setPending(null) }
  return (
    <>
      <Announcement />
      {joinCode ? (
        <JoinPage code={joinCode} onDone={done} />
      ) : path === '/ecosystem-admin' ? (
        <EcosystemAdminPanel orgId={me.accountId} />
      ) : (
        <Shell />
      )}
      <UpgradePrompt onOpenBilling={() => navigate('/billing')} />
    </>
  )
}
