import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { SessionProvider, ToastProvider } from '@kasi/ui'
import { App } from './App.tsx'

const plan = (id: string, name: string, priceMonthly: number, isFree = false) => ({ id, name, tagline: `${name} tagline`, priceMonthly, priceAnnual: priceMonthly * 10, currency: 'ZAR', features: [], limits: {}, isFree, trialDays: 0 })
const config = {
  product: 'gaia', name: 'GAIA', signupRoles: ['operator', 'analyst'], needsOwnerSetup: false, devOutbox: false,
  methods: { password: true, magicLink: false, phoneOtp: false, demo: false, oauth: [] },
  plans: [plan('sandbox', 'Sandbox', 0, true), plan('team', 'Team', 49900), plan('scale', 'Scale', 199900)], turn: [],
}
const owner = {
  id: 'u1', email: 'owner@kasi.dev', phone: null, name: 'Owner', role: 'owner', avatar: null, accountId: 'a1', accountRole: 'admin',
  accountStatus: 'active', subscriptionStatus: 'active', mfaEnabled: false, emailVerified: true, plan: { id: 'scale', name: 'Scale', features: ['*'], limits: {}, isFree: false },
}
const incident = {
  id: 'i1', number: 7, title: 'Driver SOS · driver_17', status: 'open', severity: 'critical', subject: 'driver_17', ruleId: 'r1', ruleName: 'Driver SOS', ruleType: 'match',
  assignee: null, summary: null, summarySource: null, alertCount: 1, lastAlertAt: new Date().toISOString(), openedAt: new Date().toISOString(),
  acknowledgedAt: null, resolvedAt: null, updatedAt: new Date().toISOString(), url: '/incidents/i1',
}
const overview = {
  eventsPerMin: Array(60).fill(3), eventsLastMin: 42, events24h: 12000, hourly: [{ hour: 1, n: 10 }], openIncidents: 1, acknowledged: 0, criticalActive: 1,
  mttaSec: 120, mttrSec: 900, alerts24h: 3, topSources: [{ source: 'kasimarket', n: 900 }], topTypes: [{ type: 'order.created', n: 500 }],
  rules: { n: 4, enabled: 4 }, sources: 1, recentIncidents: [incident], recentEvents: [], firingRules: [{ name: 'Driver SOS', subject: 'driver_17' }],
}

let me: typeof owner | null = null
beforeEach(() => {
  me = null
  vi.stubGlobal('fetch', vi.fn(async (input: string) => {
    const path = String(input).split('?')[0]
    const routes: Record<string, unknown> = { '/api/config': config, '/api/me': { me }, '/api/overview': overview, '/api/incidents': [incident],
      '/api/me/communications': { preferences: { email: false, inApp: false }, unread: 0, notifications: [] } }
    const body = path in routes ? routes[path] : []
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })
  }))
  vi.stubGlobal('scrollTo', () => {})
  vi.stubGlobal('WebSocket', class { readyState = 0; send() {} close() {} addEventListener() {} })
})
afterEach(() => { vi.unstubAllGlobals(); history.replaceState(null, '', '/') })

const renderApp = (path: string) => {
  history.replaceState(null, '', path)
  return render(<ToastProvider><SessionProvider><App /></SessionProvider></ToastProvider>)
}

describe('GAIA web', () => {
  it('landing explains the engine and shows plans from config', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { level: 1, name: /Plug in once/ })).toBeInTheDocument()
    for (const name of ['Sandbox', 'Team', 'Scale']) expect(await screen.findByRole('heading', { name })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Annual/ }))
    expect(screen.getAllByText('/year').length).toBeGreaterThan(0)
  })

  it('docs render publicly with navigation and copyable code', async () => {
    renderApp('/docs/ingestion')
    expect(await screen.findByRole('heading', { level: 1, name: 'Ingestion API' })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Documentation' })
    expect(within(nav).getAllByRole('link')).toHaveLength(10)
    expect(screen.getAllByRole('button', { name: /Copy to clipboard/ }).length).toBeGreaterThan(0)
    fireEvent.click(within(nav).getByRole('link', { name: 'Rules' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Rules' })).toBeInTheDocument()
    expect(location.pathname).toBe('/docs/rules')
  })

  it('signed-in owner gets mission control with live incidents and owner nav', async () => {
    me = owner
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Mission control' })).toBeInTheDocument()
    expect(location.pathname).toBe('/overview')
    expect(screen.getAllByText(/Driver SOS/).length).toBeGreaterThan(0)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: /Owner/ })).toBeInTheDocument()
  })
})
