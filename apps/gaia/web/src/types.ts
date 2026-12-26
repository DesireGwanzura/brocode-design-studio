export type Severity = 'info' | 'warn' | 'critical'
export type IncidentStatus = 'open' | 'acknowledged' | 'resolved'

export type GaiaEvent = {
  id: string; type: string; source: string; subject: string; at: string; receivedAt?: string
  metric?: string; value?: number; location?: { lat: number; lng: number }; data?: Record<string, unknown>
}

export type Incident = {
  id: string; number: number; title: string; status: IncidentStatus; severity: Severity; subject: string
  ruleId: string | null; ruleName: string | null; ruleType: string | null
  assignee: { id: string; name: string; avatar: string | null } | null
  summary: string | null; summarySource: string | null; alertCount: number; lastAlertAt: string
  openedAt: string; acknowledgedAt: string | null; resolvedAt: string | null; updatedAt: string; url: string
}

export type Evidence = {
  samples: GaiaEvent[]
  snapshot: { metric: string; agg: string; points: { minute: number; value: number | null }[] } | null
  lastValue: number | null; detail: string; location?: { lat: number; lng: number }
}

export type IncidentDetail = Incident & {
  evidence: Evidence | null
  rule: { id: string; name: string; type: string; description: string } | null
  timeline: { id: string; kind: string; actorId: string | null; actorName: string | null; body: string; data: Record<string, unknown>; at: string }[]
  alerts: { id: string; subject: string; severity: Severity; message: string; value: number | null; eventId: string | null; at: string }[]
}

export type RuleType = 'threshold' | 'rate' | 'zscore' | 'stale' | 'match'
export type Condition = { field: string; op: string; value?: string | number | boolean }
export type RuleInput = {
  name: string; type: RuleType; severity: Severity; cooldownSec: number; autoResolve: boolean; enabled: boolean
  config: Record<string, unknown>
}
export type Rule = RuleInput & {
  id: string; template: string | null; lastFiredAt: string | null; fireCount: number; description: string
  createdAt: string; updatedAt: string; firing: string[]
}
export type Template = { id: string; name: string; description: string; requires?: string; rule: RuleInput; locked: boolean; installed: boolean }
export type Preview = { fires: number; points: { minute: number; value: number | null; firing: boolean }[]; description: string; sample: GaiaEvent[] }

export type Source = {
  id: string; name: string; kind: string; eventCount: number; lastEventAt: string | null; createdAt: string
  key: { id: string; prefix: string; lastUsedAt: string | null; scopes: string[] } | null
}

export type Webhook = {
  id: string; url: string; description: string | null; events: string[]; enabled: boolean
  lastStatus: string | null; lastDeliveryAt: string | null; consecutiveFailures: number; createdAt: string
}
export type Delivery = {
  id: string; webhookId: string; eventType: string; status: 'pending' | 'retrying' | 'delivered' | 'dead'; attempts: number
  nextAt: string | null; responseCode: number | null; lastError: string | null; durationMs: number | null
  createdAt: string; deliveredAt: string | null; payload: unknown
}

export type Overview = {
  eventsPerMin: number[]; eventsLastMin: number; events24h: number; hourly: { hour: number; n: number }[]
  openIncidents: number; acknowledged: number; criticalActive: number; mttaSec: number | null; mttrSec: number | null
  alerts24h: number; topSources: { source: string; n: number }[]; topTypes: { type: string; n: number }[]
  rules: { n: number; enabled: number | null } | null; sources: number
  recentIncidents: Incident[]; recentEvents: GaiaEvent[]; firingRules: { name: string; subject: string }[]
}

export type TeamMember = { id: string; name: string; avatar: string | null; role: string; email: string | null; accountRole: string; online: boolean; you: boolean }

export type EngineHealth = {
  evaluator: { lastRunAt: string | null; durationMs: number; rules: number; errors: number; lastError: string | null; lagSec: number | null }
  ingest: { batches: number; events: number; since: string; perMin5: number }
  totals: { events: number; incidents: number; open: number; rules: number; sources: number }
  topAccounts: { accountId: string; name: string; events: number }[]
  deliveries: { queueDepth: number; delivered24h: number; dead24h: number; retrying: number; failureRate: number; lastRunAt: string | null; attemptsSinceBoot: number; failuresSinceBoot: number }
  jobs: { name: string; everyMs: number; lastRun: string | null; lastError: string | null }[]
}

/** Live push from the server on topic `gaia:<accountId>`. */
export type LiveMsg =
  | { kind: 'events'; count: number; events: GaiaEvent[] }
  | { kind: 'incident'; action: string; incident: Incident }
