import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  AccountPage, Announcement, AuthScreen, Badge, BillingPage, BlockedScreen, CallProvider, CommandPalette, LogoutPage, Modal, OwnerConsole,
  UpgradePrompt, useAsync, useSession, useUnreadCount, cx, Avatar, get, post, type Command,
} from '@kasi/ui'
import { Link, match, navigate, Redirect, usePath } from './router.tsx'
import { Logo, useLive } from './lib.tsx'
import { Icon3D, type Icon3DName } from './Icons3D.tsx'
import { Landing } from './pages/Landing.tsx'
import { Docs } from './pages/Docs.tsx'
import { OverviewPage } from './pages/Overview.tsx'
import { IncidentsPage } from './pages/Incidents.tsx'
import { RulesPage } from './pages/Rules.tsx'
import { SourcesPage } from './pages/Sources.tsx'
import { WebhooksPage } from './pages/Webhooks.tsx'
import { ExplorerPage } from './pages/Explorer.tsx'
import { TeamPage } from './pages/Team.tsx'
import { EngineHealth } from './pages/Engine.tsx'
import { JourneysPage } from './pages/Journeys.tsx'
import { DesignStudioPage } from './pages/DesignStudioPage.tsx'

export const BRAND = {
  logo: <Logo size={34} />,
  name: 'GAIA',
  tagline: 'Operational intelligence that runs in the background of every app you ship.',
  highlights: [
    { icon: <Icon3D name="sources" size="md" />, title: 'Plug in once', text: 'Stream events from ONE, KasiMarket or any system with a single API key.' },
    { icon: <Icon3D name="brain" size="md" />, title: 'Rules & anomalies', text: 'Thresholds, heartbeats, pattern matches and z-score anomaly detection.' },
    { icon: <Icon3D name="incidents" size="md" />, title: 'Incidents, not noise', text: 'Alerts are grouped into incidents with evidence, summaries and signed webhooks.' },
  ],
  roleLabels: { operator: 'Operator', analyst: 'Analyst (read-only)' },
}

type NavItem = { to: string; label: string; icon: Icon3DName; owner?: boolean }
const NAV: NavItem[] = [
  { to: '/overview', label: 'Overview', icon: 'overview' },
  { to: '/journeys', label: 'Journeys & Flow', icon: 'journeys' },
  { to: '/incidents', label: 'Incidents', icon: 'incidents' },
  { to: '/rules', label: 'Rules', icon: 'rules' },
  { to: '/sources', label: 'Sources & keys', icon: 'sources' },
  { to: '/webhooks', label: 'Webhooks', icon: 'webhooks' },
  { to: '/explorer', label: 'Explorer', icon: 'explorer' },
  { to: '/chat', label: 'Team chat', icon: 'chat' },
  { to: '/docs', label: 'Docs', icon: 'docs' },
  { to: '/billing', label: 'Billing', icon: 'billing' },
  { to: '/account', label: 'Account', icon: 'account' },
  { to: '/owner', label: 'Owner', icon: 'owner', owner: true },
]

export function App() {
  const { me, loading } = useSession()
  const path = usePath()
  useEffect(() => { document.documentElement.dataset.kTheme = 'dark' }, [])

  if (loading) return (
    <div className="g-boot bc-boot-stage">
      <div className="bc-loader-frame">
        <svg width="68" height="68" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs><radialGradient id="gaiaBootG" cx="40%" cy="35%" r="65%"><stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.52" /><stop offset="100%" stopColor="#10B981" stopOpacity="0.08" /></radialGradient></defs>
          <circle cx="32" cy="32" r="20" fill="url(#gaiaBootG)" stroke="#34D399" strokeWidth="2.2" />
          <g className="bc-anim-gaia-ring"><ellipse cx="32" cy="32" rx="20" ry="8.5" stroke="#A7F3D0" strokeWidth="2.2" /><circle cx="52" cy="32" r="2.2" fill="#ECFDF5" /></g>
          <circle className="bc-anim-gaia-core" cx="32" cy="32" r="5.5" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
        </svg>
      </div>
      <div className="bc-loader-label">Starting GAIA</div>
    </div>
  )
  if (path === '/logout') return <LogoutPage appName="GAIA" loginPath="/login" homePath="/" onNavigate={(to) => navigate(to)} />
  const isDocs = path === '/docs' || path.startsWith('/docs/')
  if (!me) {
    if (path === '/' || path === '/pricing') return <Landing />
    if (isDocs) return <PublicFrame><Docs /></PublicFrame>
    return <AuthScreen brand={BRAND} />
  }
  if (path === '/' || path === '/login' || path === '/setup') {
    return <Redirect to="/overview" />
  }
  if (me.accountStatus === 'blocked' && path !== '/billing') return <BlockedScreen />
  return <CallProvider><Console path={path} /></CallProvider>
}

function DrivePermissionsPanel() {
  const manifest = useAsync(() => get<{ version: string; standard: string; apps: { app: string; driveScope: string; permissions: string; userCommunication: string[]; ecosystemLinks: string[] }[] }>('/api/ecosystem/drive-manifest'), [])
  return (
    <section className="k-card k-stack" id="drive-permissions">
      <div className="k-row-between">
        <h3>Drive Folders, Permissions &amp; Ecosystem Data Flow</h3>
        <Badge tone="accent">{manifest.data?.standard ?? 'STD-SEC-001'}</Badge>
      </div>
      <p className="k-muted">Read-only manifest showing Google Drive access scope, allowed operations, and cross-service communication across the BroCode Intellect ecosystem.</p>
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
  )
}

/** Header + footer for public pages (landing has its own hero). */
export function PublicFrame({ children }: { children: ReactNode }) {
  return (
    <div className="g-public">
      <PublicNav />
      <main className="g-public-main">{children}</main>
      <footer className="g-foot"><Logo size={18} /> GAIA · Operational intelligence engine · <Link to="/docs/security">Security</Link> · <Link to="/docs">Docs</Link></footer>
    </div>
  )
}

export function PublicNav() {
  const { me } = useSession()
  return (
    <header className="g-pubnav">
      <Link to="/" className="g-brand"><Logo /> <span>GAIA</span></Link>
      <nav>
        <a href="/#how">How it works</a>
        <a href="/#pricing">Pricing</a>
        <Link to="/docs">Docs</Link>
        {me ? <Link className="k-btn k-btn-primary k-btn-sm" to="/overview">Open console</Link> : <>
          <Link to="/login">Sign in</Link>
          <Link className="k-btn k-btn-primary k-btn-sm" to="/login">Start free</Link>
        </>}
      </nav>
    </header>
  )
}

function Console({ path }: { path: string }) {
  const { me, upgradeReason, clearUpgrade, rt } = useSession()
  const { unread } = useUnreadCount()
  const [open, setOpen] = useState(0)
  const [navOpen, setNavOpen] = useState(false)
  const [connected, setConnected] = useState(rt.connected)
  const [pulse, setPulse] = useState(0)

  useEffect(() => rt.on('connection', (m) => setConnected(!!m.connected)), [rt])
  useEffect(() => {
    let alive = true
    const load = () => fetch('/api/incidents?status=open&limit=500', { credentials: 'include' }).then((r) => r.ok ? r.json() : []).then((x: unknown[]) => alive && setOpen(x.length)).catch(() => {})
    load()
    const t = setInterval(load, 30_000)
    return () => { alive = false; clearInterval(t) }
  }, [path])
  useLive((m) => {
    if (m.kind === 'events') setPulse((p) => p + 1)
    if (m.kind === 'incident') setOpen((n) => (m.action === 'opened' ? n + 1 : m.action === 'acknowledged' || m.action === 'resolved' ? Math.max(0, n - 1) : n))
  })
  useEffect(() => setNavOpen(false), [path])

  const commands = useMemo<Command[]>(() => [
    ...NAV.filter((n) => !n.owner || me?.role === 'owner').map((n) => ({ id: `go-${n.to}`, label: `Go to ${n.label}`, icon: '▸', run: () => navigate(n.to) })),
    { id: 'new-rule', label: 'Create a rule', icon: '＋', hint: 'Rules', run: () => navigate('/rules?new=1') },
    { id: 'connect', label: 'Connect an app', icon: '▸', hint: 'Sources', run: () => navigate('/sources?connect=1') },
    { id: 'active', label: 'Show active incidents', icon: '!', run: () => navigate('/incidents') },
    { id: 'simulate', label: 'Simulate traffic (incident scenario)', icon: '⚡', keywords: 'demo test', run: () => void post('/api/simulate', { scenario: 'incident' }).then(() => navigate('/overview')).catch(() => {}) },
    { id: 'docs-ingest', label: 'Docs: Ingestion API', icon: '§', run: () => navigate('/docs/ingestion') },
    { id: 'docs-webhooks', label: 'Docs: Webhook signatures', icon: '§', run: () => navigate('/docs/webhooks') },
    { id: 'drive-permissions', label: 'Drive & Permissions manifest', icon: '◆', run: () => navigate('/account') },
    { id: 'logout', label: 'Sign out', icon: '⎋', run: () => navigate('/logout') },
  ], [me?.role])

  if (!me) return null
  const inc = match('/incidents/:id', path)
  let page: ReactNode
  if (path === '/overview') page = <OverviewPage />
  else if (path === '/journeys') page = <JourneysPage />
  else if (path === '/incidents' || inc) page = <IncidentsPage selected={inc?.id ?? null} />
  else if (path === '/rules') page = <RulesPage />
  else if (path === '/sources') page = <SourcesPage />
  else if (path === '/webhooks') page = <WebhooksPage />
  else if (path === '/explorer') page = <ExplorerPage />
  else if (path === '/chat') page = <TeamPage />
  else if (path === '/docs' || path.startsWith('/docs/')) page = <Docs />
  else if (path === '/billing') page = <div className="k-page"><BillingPage /></div>
  else if (path === '/account') page = <div className="k-page k-stack-lg"><AccountPage /><DrivePermissionsPanel /></div>
  else if (path === '/owner' && me.role === 'owner') page = <div className="g-owner"><OwnerConsole extraTabs={[{ id: 'design-studio', label: 'Design Studio', render: () => <DesignStudioPage /> }, { id: 'engine', label: 'Engine health', render: () => <EngineHealth /> }]} /></div>
  else page = <div className="k-page"><div className="k-empty"><div className="k-empty-icon"><Icon3D name="gaia" size="lg" /></div><strong>Nothing here</strong><p><Link to="/overview">Back to overview</Link></p></div></div>

  return (
    <div className={cx('g-shell', navOpen && 'is-nav-open')}>
      <aside className="g-side">
        <Link to="/overview" className="g-brand"><Logo /> <span>GAIA</span></Link>
        <nav aria-label="Main">
          {NAV.filter((n) => !n.owner || me.role === 'owner').map((n) => (
            <Link key={n.to} to={n.to} className={cx('g-nav', (path === n.to || path.startsWith(`${n.to}/`)) && 'is-active')} aria-current={path === n.to ? 'page' : undefined}>
              <span className="g-nav-icon" aria-hidden="true"><Icon3D name={n.icon} size="sm" /></span>
              <span>{n.label}</span>
              {n.to === '/incidents' && open > 0 && <span className="g-count is-hot">{open}</span>}
              {n.to === '/chat' && unread > 0 && <span className="g-count">{unread}</span>}
            </Link>
          ))}
        </nav>
        <div className="g-side-foot">
          <span className={cx('g-live', connected && 'is-on')} key={pulse}><i />{connected ? 'Live' : 'Reconnecting…'}</span>
          <span className="k-muted">{me.plan.name} plan</span>
        </div>
      </aside>
      <div className="g-main">
        <header className="g-top">
          <button className="k-icon-btn g-burger" aria-label="Toggle menu" onClick={() => setNavOpen((o) => !o)}>☰</button>
          <button className="g-search" onClick={() => window.dispatchEvent(new Event('k:palette'))}>
            <span className="g-search-inner"><Icon3D name="explorer" size="sm" /> Search or jump to…</span><kbd>⌘K</kbd>
          </button>
          <div className="k-row">
            {open > 0 && <Link to="/incidents" className="g-alarm">{open} open incident{open === 1 ? '' : 's'}</Link>}
            <Link to="/account" className="g-me" title={me.email ?? me.name}><Avatar name={me.name} src={me.avatar} size={32} /><span>{me.name}</span></Link>
            <Link to="/logout" className="k-btn k-btn-ghost k-btn-sm" title="Sign out">Sign out</Link>
          </div>
        </header>
        <Announcement />
        <main className="g-content">{page}</main>
      </div>
      <CommandPalette commands={commands} />
      <Modal open={!!upgradeReason} onClose={clearUpgrade} title="Upgrade to unlock">
        <p className="k-muted">{upgradeReason?.message}</p>
        <UpgradePrompt onOpenBilling={() => { clearUpgrade(); navigate('/billing') }} />
      </Modal>
    </div>
  )
}
