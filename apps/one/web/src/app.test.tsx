import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { CallProvider, SessionProvider, ToastProvider } from '@kasi/ui'
import { App } from './App.tsx'
import { QuickAddPreview } from './QuickAdd.tsx'
import { renderMarkdown } from '../../shared/markdown.ts'

const me = {
  id: 'u1', email: 'thandi@demo.one', phone: null, name: 'Thandi Mokoena', role: 'member', avatar: null,
  accountId: 'a1', accountRole: 'admin', accountStatus: 'active', subscriptionStatus: 'active', mfaEnabled: false, emailVerified: true,
  plan: { id: 'enterprise', name: 'Enterprise', features: ['*'], limits: {}, isFree: false },
}
const config = { product: 'one', name: 'ONE', signupRoles: ['member'], needsOwnerSetup: false, devOutbox: false, methods: { password: true, magicLink: false, phoneOtp: false, demo: true, oauth: [] }, plans: [], turn: [] }
const home = {
  kpis: { openTasks: 7, overdue: 2, doneThisWeek: 5, pipeline: 1250000, wonThisMonth: 300000, revenueThisMonth: 420000, outstanding: 99000, teamOnline: 2, teamSize: 4 },
  trends: { tasksDone: [{ label: 'Mon', value: 2 }, { label: 'Tue', value: 3 }], revenue: [{ label: 'Jan', value: 1000 }, { label: 'Feb', value: 2000 }] },
  myTasks: [{ id: 't1', title: 'Send Sizwe the proposal', status: 'todo', priority: 'high', due_at: new Date().toISOString(), tags: ['sales'], project_name: 'Website', project_color: '#6366f1' }],
  meetings: [], activity: [], incidents: [], followUps: [],
}

const routes: Record<string, unknown> = {
  '/api/config': config, '/api/me': { me }, '/api/one/home': home,
  '/api/one/workspace': { account: { id: 'a1', name: 'Mokoena Studio', owner_id: 'u1' }, role: 'admin', plan: { name: 'Enterprise' }, seats: { used: 4, limit: null }, counts: {} },
  '/api/one/notifications': [],
  '/api/me/communications': { preferences: { email: false, inApp: false }, unread: 0, notifications: [] },
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (input: string) => {
    const path = String(input).split('?')[0]
    const body = path in routes ? routes[path] : path.startsWith('/api/chat') ? { conversations: [], unread: 0 } : []
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })
  }))
  vi.stubGlobal('WebSocket', class { static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3; readyState = 0; send() {} close() {} addEventListener() {} onopen = null; onclose = null; onmessage = null; onerror = null })
  if (!window.matchMedia) vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear() })

describe('ONE web', () => {
  it('renders the workspace shell and home for a signed-in member', async () => {
    render(<SessionProvider><ToastProvider><CallProvider><App /></CallProvider></ToastProvider></SessionProvider>)
    expect(await screen.findByRole('heading', { name: /Thandi 👋/ })).toBeInTheDocument()
    const nav = screen.getByRole('complementary', { name: 'Main navigation' })
    for (const label of ['Home', 'Chat', 'Projects', 'Clients', 'Finance', 'Insights']) expect(within(nav).getAllByText(label).length).toBeGreaterThan(0)
    expect(screen.getByText('Send Sizwe the proposal')).toBeInTheDocument()
    expect(await screen.findByText('Mokoena Studio')).toBeInTheDocument()
  })

  it('previews smart quick-add parsing', () => {
    render(<QuickAddPreview text="Call Thandi tomorrow 3pm #sales !high" />)
    const preview = screen.getByTestId('qa-preview')
    expect(preview).toHaveTextContent('Call Thandi')
    expect(preview).toHaveTextContent('#sales')
    expect(preview).toHaveTextContent(/High/)
    expect(preview).toHaveTextContent(/Tomorrow/i)
  })

  it('holds production password signups at email verification instead of mounting the workspace', async () => {
    routes['/api/config'] = { ...config, requiresEmailVerification: true }
    routes['/api/me'] = { me: { ...me, emailVerified: false } }
    try {
      render(<SessionProvider><ToastProvider><CallProvider><App /></CallProvider></ToastProvider></SessionProvider>)
      expect(await screen.findByRole('heading', { name: 'One last step' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Send verification code' })).toBeInTheDocument()
      expect(screen.queryByRole('complementary', { name: 'Main navigation' })).not.toBeInTheDocument()
    } finally { routes['/api/config'] = config; routes['/api/me'] = { me } }
  })

  it('renders markdown safely', () => {
    const html = renderMarkdown('# Hi\n\n**bold** <script>alert(1)</script> [x](javascript:alert(1))')
    expect(html).toContain('<h1>Hi</h1>')
    expect(html).toContain('<strong>bold</strong>')
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toMatch(/href="javascript:/)
  })
})
