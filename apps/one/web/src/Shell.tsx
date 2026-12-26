import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AccountPage, Avatar, BillingPage, cx, get, OwnerConsole, PeoplePicker, post, timeAgo,
  useCalls, useSession, useToast, useUnreadCount,
} from '@kasi/ui'
import { Link, match, navigate, useLocation } from './router.tsx'
import { applyTheme, storedTheme, useLive, useLiveBridge, type Notification, type Theme } from './lib.ts'
import { Spotlight } from './Spotlight.tsx'
import { Icon3D, type Icon3DName } from './Icons3D.tsx'
import { QuickAdd } from './QuickAdd.tsx'
import { TaskDrawer } from './pages/TaskDrawer.tsx'
import { HomePage } from './pages/Home.tsx'
import { ChatPage } from './pages/Chat.tsx'
import { PeoplePage } from './pages/People.tsx'
import { ProjectsPage, ProjectBoard } from './pages/Projects.tsx'
import { TasksPage } from './pages/Tasks.tsx'
import { CrmPage, ContactPage } from './pages/Crm.tsx'
import { DocsPage, DocPage } from './pages/Docs.tsx'
import { FinancePage, InvoicePage } from './pages/Finance.tsx'
import { CalendarPage } from './pages/Calendar.tsx'
import { InsightsPage } from './pages/Insights.tsx'
import { FocusPage } from './pages/Focus.tsx'
import { SettingsPage } from './pages/Settings.tsx'

type NavItem = { to: string; label: string; icon: Icon3DName; key?: string; badge?: number; mobile?: boolean }

export function Shell() {
  const { me, can } = useSession()
  const { path, query } = useLocation()
  const { unread } = useUnreadCount()
  const { startCall } = useCalls()
  const toast = useToast()
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem('one:collapsed') === '1' } catch { return false } })
  const [theme, setTheme] = useState<Theme>(storedTheme)
  const [quickAdd, setQuickAdd] = useState(false)
  const [caller, setCaller] = useState<null | 'audio' | 'video'>(null)
  const [menu, setMenu] = useState(false)
  useLiveBridge()

  useEffect(() => { applyTheme(theme) }, [theme])
  useEffect(() => { try { localStorage.setItem('one:collapsed', collapsed ? '1' : '0') } catch { /* ignore */ } }, [collapsed])

  const isOwner = me?.role === 'owner'
  const openCaller = (media: 'audio' | 'video') => {
    if (!can(media === 'video' ? 'video_calls' : 'calls')) {
      toast(`${media === 'video' ? 'Video meetings' : 'Voice calls'} are on the Business plan — start a 14-day free trial.`, 'info')
      navigate('/billing')
      return
    }
    setCaller(media)
  }
  const nav: NavItem[] = [
    { to: '/', label: 'Home', icon: 'home', key: 'h', mobile: true },
    { to: '/focus', label: 'Focus', icon: 'focus', key: 'f' },
    { to: '/chat', label: 'Chat', icon: 'chat', key: 'c', badge: unread, mobile: true },
    { to: '/people', label: 'People', icon: 'people', key: 'e' },
    { to: '/projects', label: 'Projects', icon: 'projects', key: 'p', mobile: true },
    { to: '/tasks', label: 'My tasks', icon: 'tasks', key: 't' },
    { to: '/crm', label: 'Clients', icon: 'crm', key: 'r', mobile: true },
    { to: '/docs', label: 'Docs', icon: 'docs', key: 'd' },
    { to: '/finance', label: 'Finance', icon: 'finance', key: 'm' },
    { to: '/calendar', label: 'Calendar', icon: 'calendar', key: 'a', mobile: true },
    { to: '/insights', label: 'Insights', icon: 'insights', key: 'i' },
  ]
  const lower: NavItem[] = [
    { to: '/billing', label: 'Billing', icon: 'billing', key: 'b' },
    { to: '/settings', label: 'Settings', icon: 'settings', key: 's' },
    ...(isOwner ? [{ to: '/owner', label: 'Owner console', icon: 'owner', key: 'o' }] : []),
  ]
  const all = [...nav, ...lower]
  const active = (to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`))

  // Keyboard shortcuts: g + letter navigates, n = quick add, ? = help. Ignored while typing.
  const [help, setHelp] = useState(false)
  const gRef = useRef(0)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)))) return
      if (document.querySelector('dialog[open], .k-palette-backdrop')) return
      const k = e.key.toLowerCase()
      if (Date.now() - gRef.current < 1200) {
        gRef.current = 0
        const hit = all.find((n) => n.key === k)
        if (hit) { e.preventDefault(); navigate(hit.to) }
        return
      }
      if (k === 'g') gRef.current = Date.now()
      else if (k === 'n' || k === 'q') { e.preventDefault(); setQuickAdd(true) }
      else if (e.key === '?') setHelp((h) => !h)
      else if (k === '/') { e.preventDefault(); window.dispatchEvent(new Event('one:spotlight')) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const taskParam = query.get('task')
  const page = useMemo(() => route(path, isOwner), [path, isOwner])

  const commands = [
    ...all.map((n) => ({ id: `nav:${n.to}`, label: `Go to ${n.label}`, icon: n.icon, hint: n.key ? `g ${n.key}` : undefined, run: () => navigate(n.to) })),
    { id: 'new-task', label: 'Quick add task', icon: '⚡', hint: 'n', run: () => setQuickAdd(true), keywords: 'create todo' },
    { id: 'call', label: 'Start a voice call', icon: '📞', run: () => openCaller('audio'), keywords: 'phone ring' },
    { id: 'video', label: 'Start a video meeting', icon: '🎥', run: () => openCaller('video'), keywords: 'group call zoom meet' },
    { id: 'new-doc', label: 'New document', icon: 'docs', run: () => navigate('/docs?new=1') },
    { id: 'new-invoice', label: 'New invoice', icon: '🧾', run: () => navigate('/finance?new=invoice') },
    { id: 'new-contact', label: 'New client / lead', icon: 'crm', run: () => navigate('/crm?new=1') },
    { id: 'invite', label: 'Invite a teammate', icon: '🎟️', run: () => navigate('/settings#invites') },
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`, icon: theme === 'dark' ? '☀️' : '🌙', run: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) },
    { id: 'shortcuts', label: 'Keyboard shortcuts', icon: '⌨️', hint: '?', run: () => setHelp(true) },
  ]

  return (
    <div className={cx('one-shell', collapsed && 'is-collapsed')}>
      <a className="one-skip" href="#main">Skip to content</a>
      <aside className="one-side" aria-label="Main navigation">
        <div className="one-side-head">
          <Link to="/" className="one-brand" aria-label="ONE home"><img src="/icons/app.svg" alt="" width={28} height={28} style={{ borderRadius: 8, display: "block" }} aria-hidden="true" /><span className="one-brand-name">ONE</span></Link>
          <button className="k-icon-btn one-collapse" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed((c) => !c)}>{collapsed ? '»' : '«'}</button>
        </div>
        <WorkspaceChip />
        <nav className="one-nav">
          {nav.map((n) => <NavLink key={n.to} item={n} active={active(n.to)} />)}
          <div className="one-nav-sep" />
          {lower.map((n) => <NavLink key={n.to} item={n} active={active(n.to)} />)}
        </nav>
        <div className="one-side-foot">
          {me?.plan.isFree && (
            <Link to="/billing" className="one-upsell">
              <strong>✨ Free plan</strong>
              <span>Unlock calls, video & group chat</span>
            </Link>
          )}
        </div>
      </aside>

      <div className="one-main">
        <header className="one-top">
          <button className="one-search" onClick={() => window.dispatchEvent(new Event('one:spotlight'))} aria-label="Search everything">
            <span aria-hidden>🔎</span><span className="one-search-text">Search tasks, people, clients, docs…</span><kbd>⌘K</kbd>
          </button>
          <div className="one-top-actions">
            <button className="k-btn k-btn-primary k-btn-sm one-quick" onClick={() => setQuickAdd(true)} title="Quick add (n)"><span aria-hidden>＋</span><span className="one-hide-sm">New task</span></button>
            <button className="k-icon-btn" aria-label="Start a voice call" title="Voice call" onClick={() => openCaller('audio')}>📞</button>
            <button className="k-icon-btn" aria-label="Start a video meeting" title="Video meeting" onClick={() => openCaller('video')}>🎥</button>
            <button className="k-icon-btn" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}>{theme === 'dark' ? '☀️' : '🌙'}</button>
            <NotificationBell />
            <div className="one-menu-wrap">
              <button className="one-avatar-btn" aria-haspopup="menu" aria-expanded={menu} aria-label="Account menu" onClick={() => setMenu((m) => !m)}>
                <Avatar name={me?.name ?? '?'} src={me?.avatar} size={34} online />
              </button>
              {menu && (
                <>
                  <div className="one-menu-scrim" onClick={() => setMenu(false)} />
                  <div className="one-menu" role="menu">
                    <div className="one-menu-head"><strong>{me?.name}</strong><small className="k-muted">{me?.email ?? me?.phone}</small><small className="k-muted">{me?.plan.name} plan · {me?.accountRole}</small></div>
                    <button role="menuitem" onClick={() => { setMenu(false); navigate('/settings') }}>⚙️ Settings & profile</button>
                    <button role="menuitem" onClick={() => { setMenu(false); navigate('/billing') }}>💳 Billing</button>
                    <button role="menuitem" onClick={() => { setMenu(false); setHelp(true) }}>⌨️ Shortcuts</button>
                    {isOwner && <button role="menuitem" onClick={() => { setMenu(false); navigate('/owner') }}>👑 Owner console</button>}
                    <button role="menuitem" className="is-danger" onClick={() => { setMenu(false); navigate('/logout') }}>↩ Sign out</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <main id="main" className={cx('one-content', path === '/chat' && 'is-flush')} key={path}>{page}</main>
      </div>

      <nav className="one-bottom k-only-mobile" aria-label="Quick navigation">
        {nav.filter((n) => n.mobile).map((n) => (
          <Link key={n.to} to={n.to} className={cx(active(n.to) && 'is-active')}>
            <span aria-hidden><Icon3D name={n.icon} size="sm" /></span><small>{n.label}</small>{!!n.badge && <i className="one-dot">{n.badge > 9 ? '9+' : n.badge}</i>}
          </Link>
        ))}
        <button onClick={() => window.dispatchEvent(new Event('one:spotlight'))}><span aria-hidden>☰</span><small>More</small></button>
      </nav>

      <Spotlight commands={commands} />
      <QuickAdd open={quickAdd} onClose={() => setQuickAdd(false)} />
      {taskParam && <TaskDrawer id={taskParam} onClose={() => { const q = new URLSearchParams(location.search); q.delete('task'); navigate(path + (q.size ? `?${q}` : '')) }} />}
      <PeoplePicker open={!!caller} onClose={() => setCaller(null)} allowGroup={can('group_chat')}
        cta={caller === 'video' ? 'Start video call' : 'Call'}
        onDone={async (ids) => {
          const media = caller ?? 'audio'
          setCaller(null)
          await startCall(ids, media)
        }} />
      {help && <ShortcutHelp items={all} onClose={() => setHelp(false)} />}
    </div>
  )
}

function route(path: string, isOwner: boolean): ReactNode {
  let m: Record<string, string> | null
  if (path === '/') return <HomePage />
  if (path === '/focus') return <FocusPage />
  if (path === '/chat') return <ChatPage />
  if (path === '/people') return <PeoplePage />
  if (path === '/projects') return <ProjectsPage />
  if ((m = match('/projects/:id', path))) return <ProjectBoard id={m.id} />
  if (path === '/tasks') return <TasksPage />
  if ((m = match('/tasks/:id', path))) return <TasksPage openId={m.id} />
  if (path === '/crm') return <CrmPage />
  if ((m = match('/crm/:id', path))) return <ContactPage id={m.id} />
  if (path === '/docs') return <DocsPage />
  if ((m = match('/docs/:id', path))) return <DocPage id={m.id} />
  if (path === '/finance') return <FinancePage />
  if ((m = match('/finance/:id', path))) return <InvoicePage id={m.id} />
  if (path === '/calendar') return <CalendarPage />
  if (path === '/insights') return <InsightsPage />
  if (path === '/billing') return <div className="k-page"><BillingPage /></div>
  if (path === '/settings') return <SettingsPage account={<AccountPage />} />
  if (path === '/owner' && isOwner) return <div className="k-page"><OwnerConsole /></div>
  return (
    <div className="one-404">
      <div className="one-404-num">404</div>
      <h1>Nothing lives here</h1>
      <p className="k-muted">That page moved or never existed.</p>
      <Link to="/" className="k-btn k-btn-primary">Back home</Link>
    </div>
  )
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link to={item.to} className={cx('one-nav-item', active && 'is-active')} aria-current={active ? 'page' : undefined} title={item.label}>
      <span className="one-nav-icon" aria-hidden><Icon3D name={item.icon} size="sm" /></span>
      <span className="one-nav-label">{item.label}</span>
      {!!item.badge && <span className="one-badge" aria-label={`${item.badge} unread`}>{item.badge > 99 ? '99+' : item.badge}</span>}
      {item.key && <kbd className="one-nav-kbd" aria-hidden>g {item.key}</kbd>}
    </Link>
  )
}

function WorkspaceChip() {
  const { me } = useSession()
  const [ws, setWs] = useState<{ account: { name: string }; seats: { used: number; limit: number | null } } | null>(null)
  const load = useCallback(() => { get<typeof ws>('/api/one/workspace').then(setWs).catch(() => {}) }, [])
  useEffect(load, [load, me?.accountId])
  useLive(load, ['workspace', 'people'])
  const name = ws?.account.name ?? '…'
  return (
    <Link to="/settings" className="one-ws" title="Workspace settings">
      <span className="one-ws-mark" aria-hidden>{name.slice(0, 1).toUpperCase()}</span>
      <span className="one-ws-text"><strong className="k-ellipsis">{name}</strong><small>{me?.plan.name} · {ws ? `${ws.seats.used} ${ws.seats.used === 1 ? 'member' : 'members'}` : ''}</small></span>
    </Link>
  )
}

function NotificationBell() {
  const { rt } = useSession()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notification[]>([])
  const load = useCallback(() => { get<Notification[]>('/api/one/notifications').then(setItems).catch(() => {}) }, [])
  useEffect(() => {
    load()
    return rt.on('one.notification', (m) => {
      const n = (m as unknown as { notification: Notification }).notification
      setItems((xs) => [n, ...xs.filter((x) => x.id !== n.id)])
      toast(n.title, 'info')
    })
  }, [rt, load, toast])
  const unread = items.filter((n) => !n.read_at).length
  const readAll = () => { setItems((xs) => xs.map((x) => ({ ...x, read_at: x.read_at ?? new Date().toISOString() }))); void post('/api/one/notifications/read', {}) }
  const ICON: Record<string, string> = { task: '✅', mention: '💬', crm: '🤝', finance: '💸', incident: '🚨', people: '👥', meeting: '📅' }
  return (
    <div className="one-menu-wrap">
      <button className="k-icon-btn one-bell" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        🔔{!!unread && <span className="one-bell-dot">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <>
          <div className="one-menu-scrim" onClick={() => setOpen(false)} />
          <div className="one-menu one-notifs" role="dialog" aria-label="Notifications">
            <div className="k-row-between one-notifs-head"><strong>Notifications</strong>{!!unread && <button className="k-link" onClick={readAll}>Mark all read</button>}</div>
            {!items.length && <div className="one-notifs-empty"><span aria-hidden>🌤️</span><p className="k-muted">You're all caught up.</p></div>}
            <ul className="k-list">
              {items.slice(0, 30).map((n) => (
                <li key={n.id}>
                  <button className={cx('one-notif', !n.read_at && 'is-unread')} onClick={() => {
                    setOpen(false)
                    if (!n.read_at) { setItems((xs) => xs.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x))); void post('/api/one/notifications/read', { ids: [n.id] }) }
                    if (n.link) navigate(n.link)
                  }}>
                    <span className="one-notif-icon" aria-hidden>{ICON[n.kind] ?? '🔔'}</span>
                    <span className="one-notif-main"><strong>{n.title}</strong>{n.body && <small className="k-muted">{n.body}</small>}<small className="k-fine">{timeAgo(n.created_at)}</small></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

function ShortcutHelp({ items, onClose }: { items: NavItem[]; onClose: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return (
    <div className="k-palette-backdrop" onClick={onClose}>
      <div className="k-palette one-help" role="dialog" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()}>
        <div className="k-row-between"><h2>Keyboard shortcuts</h2><button className="k-icon-btn" aria-label="Close" onClick={onClose}>✕</button></div>
        <div className="one-help-grid">
          <span><kbd>⌘</kbd><kbd>K</kbd></span><span>Search & commands</span>
          <span><kbd>/</kbd></span><span>Search</span>
          <span><kbd>N</kbd></span><span>Quick-add a task</span>
          <span><kbd>?</kbd></span><span>This help</span>
          {items.filter((i) => i.key).map((i) => <Fragment key={i.to}><span><kbd>G</kbd><kbd>{i.key!.toUpperCase()}</kbd></span><span>{i.label}</span></Fragment>)}
        </div>
      </div>
    </div>
  )
}
