import { useState } from 'react'
import { Badge, Modal, post, get, useAction, useAsync } from '@kasi/ui'
import { Panel, Skeleton } from '../lib.tsx'

type FlowLevel = 'missing_or_unknown' | 'person_dependent' | 'defined' | 'monitored' | 'failure_tested'

type DashboardData = {
  researchFramework: string
  generatedAt: string
  measurementSpec: {
    startDefinition: string
    finishDefinition: string
    denominator: string
    calendar: string
    exclusions: string
  }
  flow: {
    totalJourneysSampleSize: number
    completedJourneys: number
    unfinishedOpenCases: number
    medianCycleTimeMinutes: number | null
    p90CycleTimeMinutes: number | null
    maxOpenCaseAgeMinutes: number
    medianOpenCaseAgeMinutes: number
  }
  effortAndWaiting: {
    antiDoubleCountingRule: string
    labourLedger: {
      classification: string
      monthlyAvoidablePersonHours: number
      monthlyGrossCapacityValueZar: number
      monthlyTotalExceptionEffortHours: number
      monthlyAiReviewBurdenHours: number
      boundaryActivityHeatmap: Record<string, Record<string, { minutesPerCase: number; monthlyHours: number; monthlyCases: number }>>
    }
    waitingLedger: {
      classification: string
      totalElapsedWaitingMinutes: number
      totalOpenWipCases: number
      totalDelayedCashZar: number
      queues: {
        boundaryKey: string
        queueState: 'stable' | 'unstable_overload'
        netBacklogGrowthPerDay: number
        littlesLawApplicable: boolean
        steadyStateFlowDays: number | null
        advisory: string
        elapsedWaitingMinutes: number
        openWipCases: number
        delayedCashZar: number
        riskSummary: string
        namedOwner: string
      }[]
    }
  }
  quality: {
    firstPassCompletionRatio: number
    totalReworkCount: number
  }
  decisions: {
    note: string
    journeys: {
      journeyKey: string
      decisionLatencyMinutes: number | null
      actionLatencyMinutes: number | null
      totalCriticalPathMinutes: number | null
      isObservationTimeProxy: boolean
    }[]
  }
  control: {
    allSystemsGreenJourneyRedAlertCount: number
    missingTransitions: {
      journeyKey: string
      customerPromise: string
      currentApp: string
      currentMilestone: string
      expectedNextMilestone: string
      expectedByAt: string
      overdueMinutes: number
      namedOwner: string
      actionableNextStep: string
    }[]
    boundaries: {
      boundaryKey: string
      sourceApp: string
      targetApp: string
      levels: Record<'identity' | 'meaning' | 'state' | 'permissions' | 'provenance' | 'timing', FlowLevel>
      mandatoryControls: string[]
      highConsequence: boolean
      explicitUnknowns: string[]
      improvementGate: 'diagnose' | 'test' | 'operate'
      supersededBridgeDescription: string
      supersededBridgeRetired: boolean
      namedOwner: string
      gateEvaluation: { allowed: boolean; reason: string }
    }[]
    openRecoveryExceptions: {
      id: string
      journeyKey: string | null
      boundaryKey: string
      sourceApp: string
      failureSummary: string
      affectedDownstreamObligations: string[]
      compensatingAction: string | null
      namedOwner: string
      status: string
    }[]
  }
  semanticContracts: {
    domainApp: string
    term: string
    boundedDefinition: string
    decisionSupported: string
    translations: Record<string, string>
    namedOwner: string
  }[]
  liveHeartbeats: {
    service: string
    url: string
    reachable: boolean
    httpStatus: number | null
    latencyMs: number | null
    checkedAt: string
  }[]
}

const ACTIVITY_CODES = [
  'search',
  'transfer',
  'reconcile',
  'chase',
  'context_reconstruction',
  'correction',
  'exceptions',
  'avoidable_governance_admin',
] as const

function levelTone(lvl: FlowLevel): 'ok' | 'accent' | 'warn' | 'err' {
  if (lvl === 'failure_tested' || lvl === 'monitored') return 'ok'
  if (lvl === 'defined') return 'accent'
  if (lvl === 'person_dependent') return 'warn'
  return 'err'
}

export function JourneysPage() {
  const dash = useAsync(() => get<DashboardData>('/api/v1/journeys/dashboard'), [])
  const { busy, run } = useAction()
  const [compModal, setCompModal] = useState<{ id: string; summary: string } | null>(null)
  const [compText, setCompText] = useState('')

  if (dash.loading && !dash.data) {
    return <div className="k-page"><Skeleton rows={6} /></div>
  }

  const d = dash.data
  if (!d) {
    return <div className="k-page"><Panel title="Journeys & Flow Integrity"><p className="k-muted">Unable to load journey telemetry.</p></Panel></div>
  }

  const heatmap = d.effortAndWaiting.labourLedger.boundaryActivityHeatmap
  const boundaryKeys = Object.keys(heatmap)

  return (
    <div className="k-page k-stack-lg">
      <div className="k-row-between k-wrap">
        <div>
          <h2>Journeys &amp; Flow Integrity</h2>
          <p className="k-muted">
            Obligation-based observability (&ldquo;The Work Between the Work&rdquo;) — separating active Human API effort from passive waiting, enforcing 6-property boundary controls, and detecting stalled customer promises even when component health is green.
          </p>
        </div>
        <div className="k-row k-wrap">
          <button
            className="k-btn k-btn-soft"
            disabled={busy}
            onClick={() => run(() => post('/api/v1/journeys/probe-now', {}), 'Ecosystem services probed & warmed').then(() => dash.reload())}
          >
            ⚡ Probe &amp; Warm All Services
          </button>
        </div>
      </div>

      {/* 5-Pillar Journey Dashboard Summary */}
      <div className="k-cards">
        <div className="k-card k-stack">
          <span className="k-fine">FLOW · CYCLE TIME &amp; WIP</span>
          <strong className="k-big">{d.flow.medianCycleTimeMinutes ?? 0}m / {d.flow.p90CycleTimeMinutes ?? 0}m</strong>
          <span className="k-fine">Median / p90 · {d.flow.unfinishedOpenCases} unfinished open case(s) (max age {d.flow.maxOpenCaseAgeMinutes}m, n={d.flow.totalJourneysSampleSize})</span>
        </div>
        <div className="k-card k-stack">
          <span className="k-fine">LABOUR LEDGER · GROSS CAPACITY</span>
          <strong className="k-big">R {d.effortAndWaiting.labourLedger.monthlyGrossCapacityValueZar.toLocaleString('en-ZA')} / mo</strong>
          <span className="k-fine">{d.effortAndWaiting.labourLedger.monthlyAvoidablePersonHours}h avoidable · {d.effortAndWaiting.labourLedger.monthlyTotalExceptionEffortHours}h exceptions · {d.effortAndWaiting.labourLedger.monthlyAiReviewBurdenHours}h AI review</span>
        </div>
        <div className="k-card k-stack">
          <span className="k-fine">WAITING LEDGER · CUSTOMER CLOCK</span>
          <strong className="k-big">{d.effortAndWaiting.waitingLedger.totalElapsedWaitingMinutes}m</strong>
          <span className="k-fine">Separate ledger (not idle labour) · {d.effortAndWaiting.waitingLedger.totalOpenWipCases} WIP · R {d.effortAndWaiting.waitingLedger.totalDelayedCashZar.toLocaleString('en-ZA')} delayed cash</span>
        </div>
        <div className="k-card k-stack">
          <span className="k-fine">QUALITY &amp; CONTROL</span>
          <strong className="k-big">{Math.round(d.quality.firstPassCompletionRatio * 100)}% first-pass</strong>
          <span className="k-fine">{d.control.allSystemsGreenJourneyRedAlertCount} missing-transition alert(s) · {d.quality.totalReworkCount} rework</span>
        </div>
      </div>

      {/* All Systems Green, Customer Journey Red — Missing Expected Transitions */}
      <Panel
        title="All Systems Green, Customer Journey Red — Missing Expected Transitions"
        actions={<Badge tone={d.control.missingTransitions.length > 0 ? 'warn' : 'ok'}>{d.control.missingTransitions.length} overdue</Badge>}
      >
        {d.control.missingTransitions.length === 0 ? (
          <p className="k-muted">All active customer obligations are within their expected milestone SLA windows.</p>
        ) : (
          <div className="k-stack">
            {d.control.missingTransitions.map((m) => (
              <div key={m.journeyKey} className="k-alert k-alert-err">
                <div className="k-row-between k-wrap">
                  <strong>{m.customerPromise} (<code>{m.journeyKey}</code>)</strong>
                  <Badge tone="err">Overdue by {m.overdueMinutes}m · Owner: {m.namedOwner}</Badge>
                </div>
                <span>Stuck after <code>{m.currentMilestone}</code> in <strong>{m.currentApp.toUpperCase()}</strong> — awaiting <code>{m.expectedNextMilestone}</code>.</span>
                <span className="k-fine">Next step: {m.actionableNextStep}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {/* 6-Property Ordinal Flow Integrity Matrix & 30/60/90 Bridge Retirement */}
      <Panel
        title="Six-Property Ordinal Flow Integrity Matrix & 30/60/90 Bridge Retirement"
        actions={<Badge tone="accent">Hard-Gated Mandatory Controls</Badge>}
      >
        <p className="k-fine" style={{ marginBottom: '.75rem' }}>
          High-consequence actions are hard-gated on mandatory controls — a high average never compensates for a missing critical control.
        </p>
        <div className="k-table-scroll">
          <table className="k-table">
            <thead>
              <tr>
                <th>Boundary</th>
                <th>Identity</th>
                <th>Meaning</th>
                <th>State</th>
                <th>Permissions</th>
                <th>Provenance</th>
                <th>Timing</th>
                <th>Gate &amp; Bridge Status</th>
              </tr>
            </thead>
            <tbody>
              {d.control.boundaries.map((b) => (
                <tr key={b.boundaryKey}>
                  <td>
                    <strong>{b.boundaryKey}</strong>
                    <div className="k-fine">Owner: {b.namedOwner}</div>
                    {b.explicitUnknowns.length > 0 && <div className="k-fine">Unknown: {b.explicitUnknowns[0]}</div>}
                  </td>
                  <td><Badge tone={levelTone(b.levels.identity)}>{b.levels.identity}</Badge></td>
                  <td><Badge tone={levelTone(b.levels.meaning)}>{b.levels.meaning}</Badge></td>
                  <td><Badge tone={levelTone(b.levels.state)}>{b.levels.state}</Badge></td>
                  <td><Badge tone={levelTone(b.levels.permissions)}>{b.levels.permissions}</Badge></td>
                  <td><Badge tone={levelTone(b.levels.provenance)}>{b.levels.provenance}</Badge></td>
                  <td><Badge tone={levelTone(b.levels.timing)}>{b.levels.timing}</Badge></td>
                  <td>
                    <Badge tone={b.gateEvaluation.allowed ? 'ok' : 'err'}>{b.improvementGate.toUpperCase()}</Badge>{' '}
                    <Badge tone={b.supersededBridgeRetired ? 'ok' : 'warn'}>
                      {b.supersededBridgeRetired ? 'Old bridge retired' : 'Bridge active'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Queue Stability & Little's Law Overload Guardrail + Recovery Exceptions */}
      <div className="k-grid-2">
        <Panel title="Queue Stability & Little's Law Guardrail">
          <div className="k-stack">
            {d.effortAndWaiting.waitingLedger.queues.map((q) => (
              <div key={q.boundaryKey} className="k-card k-stack">
                <div className="k-row-between">
                  <strong>{q.boundaryKey}</strong>
                  <Badge tone={q.queueState === 'stable' ? 'ok' : 'warn'}>
                    {q.queueState === 'stable' ? 'Stable (L = λW valid)' : `Overload (+${q.netBacklogGrowthPerDay}/day)`}
                  </Badge>
                </div>
                <span className="k-fine">{q.advisory}</span>
                <span className="k-fine">WIP: {q.openWipCases} · Waiting: {q.elapsedWaitingMinutes}m · Owner: {q.namedOwner}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Downstream Error Propagation & Compensating Actions">
          {d.control.openRecoveryExceptions.length === 0 ? (
            <p className="k-muted">Zero open cross-boundary exceptions requiring compensation.</p>
          ) : (
            <div className="k-stack">
              {d.control.openRecoveryExceptions.map((ex) => (
                <div key={ex.id} className="k-card k-stack">
                  <div className="k-row-between">
                    <strong>{ex.boundaryKey}</strong>
                    <Badge tone="warn">{ex.namedOwner}</Badge>
                  </div>
                  <span>{ex.failureSummary}</span>
                  <div className="k-fine">
                    Downstream obligations affected: {ex.affectedDownstreamObligations.join(' · ')}
                  </div>
                  <div>
                    <button
                      className="k-btn k-btn-primary k-btn-sm"
                      onClick={() => { setCompModal({ id: ex.id, summary: ex.failureSummary }); setCompText('') }}
                    >
                      Commit Compensating Action
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      {/* Boundary-Scoped Human API Heatmap (Never Employee-Ranked) */}
      <Panel
        title="Boundary-Scoped Human API Activity Heatmap (Anti-Double-Counting)"
        actions={<Badge tone="ok">Boundary-Only · Zero Employee Ranking</Badge>}
      >
        <p className="k-fine" style={{ marginBottom: '.75rem' }}>
          {d.effortAndWaiting.antiDoubleCountingRule} Gross capacity value is never automatically booked as cash savings.
        </p>
        <div className="k-table-scroll">
          <table className="k-table">
            <thead>
              <tr>
                <th>Boundary</th>
                {ACTIVITY_CODES.map((code) => <th key={code}>{code.replace(/_/g, ' ')}</th>)}
              </tr>
            </thead>
            <tbody>
              {boundaryKeys.map((bk) => (
                <tr key={bk}>
                  <td><strong>{bk}</strong></td>
                  {ACTIVITY_CODES.map((code) => {
                    const cell = heatmap[bk]?.[code]
                    return (
                      <td key={code}>
                        {cell ? <Badge tone={cell.monthlyHours >= 10 ? 'warn' : 'accent'}>{cell.monthlyHours}h/mo</Badge> : <span className="k-muted">—</span>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Bounded-Context Semantic Contracts & Live Service Keep-Warm Heartbeats */}
      <div className="k-grid-2">
        <Panel title="Bounded-Context Semantic Translation Contracts">
          <div className="k-stack">
            {d.semanticContracts.map((c) => (
              <div key={`${c.domainApp}:${c.term}`} className="k-card k-stack">
                <div className="k-row-between">
                  <strong><code>{c.domainApp}</code> · <code>{c.term}</code></strong>
                  <span className="k-fine">{c.namedOwner}</span>
                </div>
                <span className="k-fine">{c.boundedDefinition}</span>
                <div className="k-fine">
                  Translations: {Object.entries(c.translations).map(([k, v]) => `${k} → ${v}`).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Ecosystem 10-Min Keep-Warm & Service Heartbeats">
          {d.liveHeartbeats.length === 0 ? (
            <p className="k-muted">Click &ldquo;Probe &amp; Warm All Services&rdquo; above to run an immediate live health &amp; Render warm-up sweep across ONE, ApplyOS, LeadForge, FX Engine, HCE, and MCP Gateway.</p>
          ) : (
            <div className="k-stack">
              {d.liveHeartbeats.map((h) => (
                <div key={h.service} className="k-row-between">
                  <span><strong>{h.service.toUpperCase()}</strong> <span className="k-fine">({h.latencyMs ?? '—'}ms)</span></span>
                  <Badge tone={h.reachable ? 'ok' : 'err'}>{h.reachable ? `HTTP ${h.httpStatus}` : 'Unreachable'}</Badge>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Decision vs. Action Latency & Measurement Denominator">
        <p className="k-fine">{d.decisions.note}</p>
        <div className="k-table-scroll">
          <table className="k-table">
            <thead>
              <tr>
                <th>Journey</th>
                <th>Decision Latency</th>
                <th>Action Latency</th>
                <th>Total Critical Path</th>
                <th>Timestamp Basis</th>
              </tr>
            </thead>
            <tbody>
              {d.decisions.journeys.map((j) => (
                <tr key={j.journeyKey}>
                  <td><code>{j.journeyKey}</code></td>
                  <td>{j.decisionLatencyMinutes !== null ? `${j.decisionLatencyMinutes}m` : 'Pending decision'}</td>
                  <td>{j.actionLatencyMinutes !== null ? `${j.actionLatencyMinutes}m` : 'Awaiting commitment'}</td>
                  <td>{j.totalCriticalPathMinutes !== null ? `${j.totalCriticalPathMinutes}m` : 'Open WIP'}</td>
                  <td><Badge tone={j.isObservationTimeProxy ? 'warn' : 'ok'}>{j.isObservationTimeProxy ? 'Observation proxy' : 'True event time'}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="k-fine" style={{ marginTop: '.6rem' }}>
          Denominator: {d.measurementSpec.denominator} · Calendar: {d.measurementSpec.calendar} · Exclusions: {d.measurementSpec.exclusions}
        </p>
      </Panel>

      <Modal open={!!compModal} onClose={() => setCompModal(null)} title="Commit Compensating Business Action">
        <div className="k-stack">
          <p className="k-muted">{compModal?.summary}</p>
          <p className="k-fine">Compensation is an explicit new business action across affected downstream obligations, not an assumed database rollback.</p>
          <textarea
            rows={3}
            placeholder="Describe the compensating business action (e.g. Regenerated SOW delivery schedule while preserving separate Finance billing address)…"
            value={compText}
            onChange={(e) => setCompText(e.target.value)}
          />
          <div className="k-row">
            <button
              className="k-btn k-btn-primary"
              disabled={busy || compText.trim().length < 5}
              onClick={() => {
                if (!compModal) return
                void run(
                  () => post(`/api/v1/journeys/exceptions/${encodeURIComponent(compModal.id)}/compensate`, { compensatingAction: compText.trim() }),
                  'Compensating business action committed'
                ).then(() => { setCompModal(null); dash.reload() })
              }}
            >
              Commit Action
            </button>
            <button className="k-btn k-btn-ghost" onClick={() => setCompModal(null)}>Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
