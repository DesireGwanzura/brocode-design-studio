import { useState } from 'react'
import { Badge, BarChart, cx, Empty, get, post, timeAgo, useAction, useAsync, useSession } from '@kasi/ui'
import { useLive, type Incident } from '../lib.ts'
import { Link } from '../router.tsx'
import { openTask } from './Projects.tsx'
import { goChat } from './Chat.tsx'
import { Skeleton } from './Skeleton.tsx'

type FlowSummary = {
  antiDoubleCountingRule: string
  labourLedger: {
    note: string
    monthlyAvoidableHours: number
    monthlyGrossCapacityZar: number
    monthlyExceptionHours: number
    monthlyAiReviewHours: number
    rows: { id: string; boundaryKey: string; primaryActivityCode: string; monthlyCaseVolume: number; avoidableActiveMinutesPerCase: number; namedOwner: string }[]
  }
  waitingLedger: {
    note: string
    totalElapsedWaitingMinutes: number
    totalOpenWipCases: number
    totalDelayedCashZar: number
    queues: { boundaryKey: string; queueState: 'stable' | 'unstable_overload'; netBacklogGrowthPerDay: number; littlesLawValid: boolean; openWipCases: number; elapsedWaitingMinutes: number; namedOwner: string }[]
  }
  obligations: {
    id: string
    journeyKey: string
    customerPromise: string
    currentBoundary: string
    currentMilestone: string
    expectedNextMilestone: string | null
    namedOwner: string
    status: string
    semanticTranslation: { sourceTerm: string; oneCrmTerm: string; oneFinanceTerm: string; deliveryVsBillingAddressSeparated: boolean }
    compensatingAction: string | null
  }[]
  overdueCount: number
}

type Insights = {
  gaiaConfigured: boolean; webhookConfigured: boolean; queueDepth: number; docsUrl: string; webhookUrl: string; deep: boolean
  incidents: Incident[]; signals: { label: string; value: number }[]; events: string[]
}
const SEV: Record<string, { tone: 'err' | 'warn' | 'accent'; label: string }> = { critical: { tone: 'err', label: 'Critical' }, warn: { tone: 'warn', label: 'Warning' }, info: { tone: 'accent', label: 'Info' } }

export function InsightsPage() {
  const { me } = useSession()
  const { data, loading, reload } = useAsync(() => get<Insights>('/api/one/insights'), [])
  const flow = useAsync(() => get<FlowSummary>('/api/one/flow/summary'), [])
  const { busy, run } = useAction()
  const [compNotes, setCompNotes] = useState<Record<string, string>>({})
  useLive(reload, ['incident', 'task'])
  if (loading && !data) return <div className="k-page"><Skeleton rows={3} /><Skeleton cards={3} /></div>
  if (!data) return null
  const open = data.incidents.filter((i) => i.status !== 'resolved')
  const healthy = data.gaiaConfigured && data.webhookConfigured
  return (
    <div className="k-page">
      <div className="k-page-head">
        <div><h1>Insights <span className="one-gaia-tag">powered by GAIA</span></h1><p className="k-muted">GAIA watches how ONE is running for your business and turns problems into action — automatically.</p></div>
        <a className="k-btn k-btn-soft" href={data.docsUrl} target="_blank" rel="noreferrer">📖 GAIA docs ↗</a>
      </div>

      <section className={cx('one-gaia-hero', healthy ? 'is-ok' : 'is-warn')}>
        <div className="one-gaia-orb" aria-hidden><span /></div>
        <div className="k-stack" style={{ gap: '.35rem' }}>
          <h2>{healthy ? 'GAIA is watching your workspace' : 'GAIA is partially connected'}</h2>
          <p className="k-muted">{open.length ? `${open.length} open incident${open.length > 1 ? 's' : ''} right now.` : 'No open incidents — all systems calm.'}</p>
          <div className="k-row k-wrap">
            <Badge tone={data.gaiaConfigured ? 'ok' : 'warn'}>{data.gaiaConfigured ? '✓' : '○'} Events → GAIA</Badge>
            <Badge tone={data.webhookConfigured ? 'ok' : 'warn'}>{data.webhookConfigured ? '✓' : '○'} Incidents ← GAIA</Badge>
            <Badge tone={data.queueDepth ? 'warn' : 'neutral'}>{data.queueDepth} queued</Badge>
          </div>
          {!healthy && me?.role === 'owner' && <p className="k-fine">Configure the <code>gaia</code> and <code>gaiaWebhook</code> integrations in the <Link to="/owner" className="k-link">owner console</Link>.</p>}
          {!healthy && me?.role !== 'owner' && <p className="k-fine">Ask the platform owner to connect GAIA.</p>}
        </div>
      </section>

      <div className="one-home-grid">
        <section className="k-card one-panel">
          <div className="k-row-between"><h3>Incidents</h3>{!data.deep && <small className="k-muted">last 5 · <Link to="/billing" className="k-link">Enterprise</Link> shows full history</small>}</div>
          {!data.incidents.length ? <Empty icon="🌿" title="No incidents yet">When GAIA detects a problem it opens a task and a war-room chat here.</Empty> : (
            <ul className="k-list">
              {data.incidents.map((i) => {
                const sev = SEV[i.severity ?? 'info'] ?? SEV.info
                return (
                  <li key={i.id} className={cx('one-incident', i.status === 'resolved' && 'is-resolved')}>
                    <span className={cx('one-sev', `is-${i.severity ?? 'info'}`)} aria-hidden />
                    <div className="one-incident-main">
                      <strong className="k-ellipsis">{i.title}</strong>
                      <small className="k-muted">{i.status === 'resolved' ? `Resolved ${timeAgo(i.resolved_at ?? i.opened_at)}` : `Opened ${timeAgo(i.opened_at)}`}{i.summary ? ` · ${i.summary}` : ''}</small>
                    </div>
                    <Badge tone={i.status === 'resolved' ? 'ok' : sev.tone}>{i.status === 'resolved' ? 'resolved' : sev.label}</Badge>
                    {i.task_id && <button className="k-btn k-btn-sm k-btn-ghost" onClick={() => openTask(i.task_id!)}>Task</button>}
                    {i.conversation_id && <button className="k-btn k-btn-sm k-btn-soft" onClick={() => goChat(i.conversation_id!)}>War room</button>}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
        <section className="k-card one-panel">
          <div className="k-row-between"><h3>Signals sent · 30 days</h3>{!data.deep && <small className="k-muted">top 3</small>}</div>
          {!data.signals.length ? <p className="k-fine">Nothing tracked yet — create a task or send a message.</p> : <BarChart data={data.signals} height={160} />}
          <p className="k-fine one-mt">Events ONE reports: {data.events.map((e) => <code key={e} className="one-code-chip">{e}</code>)}</p>
        </section>
      </div>

      <section className="k-card one-how">
        <h3>How ONE × GAIA works</h3>
        <ol className="one-steps">
          <li><span>1</span><div><strong>ONE reports</strong><p className="k-muted">Meaningful business events (tasks done, deals won, invoices paid, chat volume, failed sign-ins) stream to GAIA in the background — never blocking your work.</p></div></li>
          <li><span>2</span><div><strong>GAIA watches</strong><p className="k-muted">GAIA learns normal patterns, applies alert rules and opens an incident when something looks wrong — e.g. a spike in failed logins.</p></div></li>
          <li><span>3</span><div><strong>ONE reacts</strong><p className="k-muted">A signed webhook lands here: ONE creates a 🚨 task in the Incidents project and a war-room group chat with your admins. Updates and resolution flow back in real time.</p></div></li>
        </ol>
        <p className="k-fine">Webhook endpoint: <code>{data.webhookUrl}</code> · signed with HMAC-SHA256 (<code>x-gaia-signature</code>).</p>
      </section>

      {flow.data && (
        <section className="k-card k-stack" style={{ marginTop: '1rem' }}>
          <div className="k-row-between k-wrap">
            <div>
              <h3>Flow Integrity &amp; Two-Ledger Fragmentation Diagnostics</h3>
              <p className="k-fine">{flow.data.antiDoubleCountingRule}</p>
            </div>
            <Badge tone={flow.data.overdueCount > 0 ? 'warn' : 'ok'}>
              {flow.data.overdueCount > 0 ? `${flow.data.overdueCount} overdue obligation(s)` : 'All obligations on schedule'}
            </Badge>
          </div>

          <div className="k-cards">
            <div className="k-card k-stack">
              <span className="k-fine">LABOUR LEDGER · GROSS CAPACITY</span>
              <strong className="k-big">R {flow.data.labourLedger.monthlyGrossCapacityZar.toLocaleString('en-ZA')} / mo</strong>
              <span className="k-fine">{flow.data.labourLedger.monthlyAvoidableHours}h avoidable · {flow.data.labourLedger.monthlyExceptionHours}h exceptions · {flow.data.labourLedger.monthlyAiReviewHours}h AI review ({flow.data.labourLedger.note})</span>
            </div>
            <div className="k-card k-stack">
              <span className="k-fine">WAITING LEDGER · CUSTOMER CLOCK</span>
              <strong className="k-big">{flow.data.waitingLedger.totalElapsedWaitingMinutes}m</strong>
              <span className="k-fine">{flow.data.waitingLedger.totalOpenWipCases} open WIP · R {flow.data.waitingLedger.totalDelayedCashZar.toLocaleString('en-ZA')} delayed cash ({flow.data.waitingLedger.note})</span>
            </div>
          </div>

          <div className="k-grid-2">
            <div className="k-stack">
              <strong>Cross-Boundary Customer Obligations</strong>
              {flow.data.obligations.map((obl) => (
                <div key={obl.id} className="k-card k-stack">
                  <div className="k-row-between k-wrap">
                    <strong>{obl.customerPromise}</strong>
                    <Badge tone={obl.status === 'completed' || obl.status === 'compensated' ? 'ok' : 'warn'}>{obl.status}</Badge>
                  </div>
                  <span className="k-fine">Boundary: <code>{obl.currentBoundary}</code> · Owner: {obl.namedOwner}</span>
                  <span className="k-fine">
                    Semantic translation: <code>{obl.semanticTranslation.sourceTerm}</code> → CRM <code>{obl.semanticTranslation.oneCrmTerm}</code> → Finance <code>{obl.semanticTranslation.oneFinanceTerm}</code> (Billing ≠ Delivery address preserved)
                  </span>
                  {obl.expectedNextMilestone && obl.status === 'awaiting_approval' && (
                    <div className="k-row k-wrap">
                      <input
                        placeholder="Compensating business action…"
                        value={compNotes[obl.id] ?? ''}
                        onChange={(e) => setCompNotes((prev) => ({ ...prev, [obl.id]: e.target.value }))}
                      />
                      <button
                        className="k-btn k-btn-sm k-btn-soft"
                        disabled={busy || (compNotes[obl.id] ?? '').trim().length < 5}
                        onClick={() =>
                          run(
                            () => post(`/api/one/flow/obligations/${encodeURIComponent(obl.id)}/compensate`, { compensatingAction: (compNotes[obl.id] ?? '').trim() }),
                            'Compensating action recorded'
                          ).then(() => flow.reload())
                        }
                      >
                        Compensate
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="k-stack">
              <strong>Queue Stability &amp; Boundary Heatmap (Never Employee-Ranked)</strong>
              {flow.data.waitingLedger.queues.map((q) => (
                <div key={q.boundaryKey} className="k-card k-stack">
                  <div className="k-row-between">
                    <strong>{q.boundaryKey}</strong>
                    <Badge tone={q.littlesLawValid ? 'ok' : 'warn'}>
                      {q.littlesLawValid ? 'Stable (L = λW valid)' : `Overload (+${q.netBacklogGrowthPerDay}/day — L = λW blocked)`}
                    </Badge>
                  </div>
                  <span className="k-fine">WIP: {q.openWipCases} · Elapsed wait: {q.elapsedWaitingMinutes}m · Owner: {q.namedOwner}</span>
                </div>
              ))}
              {flow.data.labourLedger.rows.map((r) => (
                <div key={r.id} className="k-row-between k-fine">
                  <span><strong>{r.boundaryKey}</strong> · <code>{r.primaryActivityCode}</code></span>
                  <span>{r.avoidableActiveMinutesPerCase}m × {r.monthlyCaseVolume}/mo</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
