import { useEffect, useState } from 'react'

type AuthStatus = {
  app: string
  workosConfigured: boolean
  postgresConfigured: boolean
  gaiaWebhookConfigured: boolean
}

type OrgMember = {
  organisationId: string
  identityId: string
  role: 'tenant_admin' | 'project_admin' | 'member' | 'agent'
  status: 'active' | 'revoked'
}

type Partition = {
  id: string
  projectId: string
  organisationId: string
  slug: string
  name: string
}

const APP_KEYS = ['one', 'gaia', 'leadforge', 'applyos', 'fx-engine', 'hce', 'business-os'] as const

export function EcosystemAdminPanel({ orgId }: { orgId: string }) {
  const [status, setStatus] = useState<AuthStatus | null>(null)
  const [members, setMembers] = useState<OrgMember[]>([])
  const [partitions, setPartitions] = useState<Partition[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function refresh() {
    setError(null)
    try {
      const [statusRes, memRes, partRes] = await Promise.all([
        fetch('/api/v1/ecosystem/auth/status'),
        fetch(`/api/v1/ecosystem/orgs/${encodeURIComponent(orgId)}/members`),
        fetch(`/api/v1/ecosystem/orgs/${encodeURIComponent(orgId)}/partitions`),
      ])
      if (statusRes.ok) setStatus((await statusRes.json()) as AuthStatus)
      if (memRes.ok) {
        const data = (await memRes.json()) as { members?: OrgMember[] }
        setMembers(data.members ?? [])
      }
      if (partRes.ok) {
        const data = (await partRes.json()) as { partitions?: Partition[] }
        setPartitions(data.partitions ?? [])
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load ecosystem status.')
    }
  }

  useEffect(() => {
    void refresh()
  }, [orgId])

  async function toggleEntitlement(appKey: (typeof APP_KEYS)[number], enabled: boolean) {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/v1/ecosystem/orgs/${encodeURIComponent(orgId)}/entitlements`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ appKey, enabled }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setError(data.error ?? `Failed to update entitlement (HTTP ${res.status})`)
      }
    } finally {
      setBusy(false)
    }
  }

  async function revokeMember(identityId: string) {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/v1/ecosystem/orgs/${encodeURIComponent(orgId)}/members/${encodeURIComponent(identityId)}`,
        { method: 'DELETE' }
      )
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setError(data.error ?? `Failed to revoke membership (HTTP ${res.status})`)
        return
      }
      await refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-label="Ecosystem Tenant Admin" style={{ padding: 16, display: 'grid', gap: 16 }}>
      <header>
        <h2>Ecosystem Access &amp; Entitlements</h2>
        {status && (
          <p>
            WorkOS AuthKit: {status.workosConfigured ? 'Ready' : 'Pending'} · PostgreSQL RLS:{' '}
            {status.postgresConfigured ? 'Configured' : 'Pending'} · GAIA Webhook:{' '}
            {status.gaiaWebhookConfigured ? 'Configured' : 'Pending'}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
      </header>

      <div>
        <h3>Organisation Members ({members.length})</h3>
        {members.length === 0 ? (
          <p>No active organisation memberships loaded.</p>
        ) : (
          <ul>
            {members.map((m) => (
              <li key={m.identityId}>
                {m.identityId} — {m.role} ({m.status}){' '}
                {m.status === 'active' && (
                  <button type="button" disabled={busy} onClick={() => void revokeMember(m.identityId)}>
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3>Partitions ({partitions.length})</h3>
        {partitions.length === 0 ? (
          <p>No partitions created yet.</p>
        ) : (
          <ul>
            {partitions.map((pt) => (
              <li key={pt.id}>
                {pt.name} ({pt.slug})
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3>Application Entitlements</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {APP_KEYS.map((appKey) => (
            <button key={appKey} type="button" disabled={busy} onClick={() => void toggleEntitlement(appKey, true)}>
              Enable {appKey}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
