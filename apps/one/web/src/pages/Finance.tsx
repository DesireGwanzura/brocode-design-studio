import { useEffect, useMemo, useState } from 'react'
import { Badge, cx, del, Empty, Field, get, Modal, patch, post, useAction, useAsync, useSession } from '@kasi/ui'
import { invoiceTotals, VAT_RATE } from '../../../shared/finance.ts'
import { canManage, compactRands, rands, useLive, type Contact, type Invoice, type LineItem, type Project } from '../lib.ts'
import { Link, navigate, useLocation } from '../router.tsx'
import { Skeleton } from './Skeleton.tsx'

type Summary = { months: { key: string; label: string; income: number; expenses: number }[]; outstanding: number; overdue: number; quotesOpen: number; vatCollected: number }
type Expense = { id: string; description: string; amount: number; category: string; project_name: string | null; spent_at: string }
const STATUS_TONE: Record<string, 'neutral' | 'ok' | 'warn' | 'err' | 'accent'> = { draft: 'neutral', sent: 'accent', paid: 'ok', void: 'err', accepted: 'ok', declined: 'err' }
const CATS = ['travel', 'equipment', 'software', 'marketing', 'contractors', 'office', 'other']
const today = () => new Date().toISOString().slice(0, 10)
const plusDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)
const isLate = (i: Invoice) => i.kind === 'invoice' && i.status === 'sent' && !!i.due_date && i.due_date < today()

function Restricted() {
  return <div className="k-page"><Empty icon="🔐" title="Finance is for admins and managers">Ask a workspace admin to give you the manager role.</Empty></div>
}

export function FinancePage() {
  const { me } = useSession()
  const { query } = useLocation()
  const [tab, setTab] = useState<'invoice' | 'quote' | 'expenses'>('invoice')
  const [builder, setBuilder] = useState<null | 'invoice' | 'quote'>(null)
  const [expense, setExpense] = useState(false)
  const allowed = canManage(me)
  const sum = useAsync(() => (allowed ? get<Summary>('/api/one/finance/summary') : Promise.resolve(null)), [allowed])
  const invs = useAsync(() => (allowed ? get<Invoice[]>('/api/one/invoices') : Promise.resolve([])), [allowed])
  const exps = useAsync(() => (allowed ? get<Expense[]>('/api/one/expenses') : Promise.resolve([])), [allowed])
  const { run } = useAction()
  useLive(() => { sum.reload(); invs.reload() }, ['invoice', 'expense'])
  useEffect(() => { const n = query.get('new'); if (n === 'invoice' || n === 'quote') setBuilder(n) }, [query])
  if (!allowed) return <Restricted />

  const s = sum.data
  const list = (invs.data ?? []).filter((i) => i.kind === tab)
  const max = Math.max(1, ...(s?.months ?? []).flatMap((m) => [m.income, m.expenses]))
  const net = (s?.months ?? []).reduce((t, m) => t + m.income - m.expenses, 0)

  return (
    <div className="k-page one-wide">
      <div className="k-page-head">
        <div><h1>Finance</h1><p className="k-muted">Quotes, VAT invoices and expenses — all in Rand, VAT at {VAT_RATE * 100}%.</p></div>
        <div className="k-row k-wrap">
          <button className="k-btn k-btn-soft" onClick={() => setExpense(true)}>＋ Expense</button>
          <button className="k-btn k-btn-soft" onClick={() => setBuilder('quote')}>＋ Quote</button>
          <button className="k-btn k-btn-primary" onClick={() => setBuilder('invoice')}>＋ Invoice</button>
        </div>
      </div>

      {!s ? <Skeleton rows={3} /> : (
        <>
          <div className="one-kpis">
            <div className="one-kpi"><span className="one-kpi-label">Outstanding</span><strong className="one-kpi-value">{compactRands(s.outstanding)}</strong><small className="k-muted">sent, not yet paid</small></div>
            <div className="one-kpi"><span className="one-kpi-label">Overdue</span><strong className={cx('one-kpi-value', s.overdue > 0 && 'one-late')}>{compactRands(s.overdue)}</strong><small className="k-muted">{s.overdue ? 'chase these today' : 'all on time'}</small></div>
            <div className="one-kpi"><span className="one-kpi-label">Open quotes</span><strong className="one-kpi-value">{compactRands(s.quotesOpen)}</strong><small className="k-muted">awaiting client reply</small></div>
            <div className="one-kpi"><span className="one-kpi-label">VAT collected</span><strong className="one-kpi-value">{compactRands(s.vatCollected)}</strong><small className="k-muted">on paid invoices · for SARS</small></div>
          </div>
          <section className="k-card one-cashflow">
            <div className="k-row-between"><h3>Cashflow · 6 months</h3><div className="k-row k-fine"><span className="one-legend is-in">Income</span><span className="one-legend is-out">Expenses</span><strong className={net < 0 ? 'one-late' : 'one-ok'}>Net {rands(net)}</strong></div></div>
            <div className="one-cf-chart" role="img" aria-label="Income and expenses per month">
              {s.months.map((m) => (
                <div key={m.key} className="one-cf-col" title={`${m.label}: in ${rands(m.income)}, out ${rands(m.expenses)}`}>
                  <div className="one-cf-bars">
                    <i className="is-in" style={{ height: `${(m.income / max) * 100}%` }} />
                    <i className="is-out" style={{ height: `${(m.expenses / max) * 100}%` }} />
                  </div>
                  <small>{m.label}</small>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <div className="k-seg one-mt" role="tablist" aria-label="Finance sections">
        <button role="tab" aria-selected={tab === 'invoice'} className={cx(tab === 'invoice' && 'is-active')} onClick={() => setTab('invoice')}>Invoices</button>
        <button role="tab" aria-selected={tab === 'quote'} className={cx(tab === 'quote' && 'is-active')} onClick={() => setTab('quote')}>Quotes</button>
        <button role="tab" aria-selected={tab === 'expenses'} className={cx(tab === 'expenses' && 'is-active')} onClick={() => setTab('expenses')}>Expenses</button>
      </div>

      <section className="k-card one-table-card">
        {tab === 'expenses' ? (
          !exps.data?.length ? <Empty icon="🧾" title="No expenses logged" /> : (
            <table className="k-table">
              <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Project</th><th className="one-num">Amount</th><th /></tr></thead>
              <tbody>{exps.data.map((e) => (
                <tr key={e.id}><td>{e.spent_at.slice(0, 10)}</td><td>{e.description}</td><td><Badge>{e.category}</Badge></td><td className="k-muted">{e.project_name ?? '—'}</td><td className="one-num">{rands(e.amount)}</td>
                  <td><button className="k-icon-btn one-xs" aria-label={`Delete ${e.description}`} onClick={() => confirm('Delete expense?') && run(() => del(`/api/one/expenses/${e.id}`)).then(() => { exps.reload(); sum.reload() })}>✕</button></td></tr>
              ))}</tbody>
            </table>
          )
        ) : !list.length ? (
          <Empty icon={tab === 'quote' ? '📨' : '🧾'} title={`No ${tab}s yet`}><button className="k-btn k-btn-primary" onClick={() => setBuilder(tab)}>Create a {tab}</button></Empty>
        ) : (
          <table className="k-table">
            <thead><tr><th>Number</th><th>Client</th><th>Issued</th><th>{tab === 'quote' ? 'Valid until' : 'Due'}</th><th>Status</th><th className="one-num">Total</th></tr></thead>
            <tbody>{list.map((i) => (
              <tr key={i.id} className="one-click-row" onClick={() => navigate(`/finance/${i.id}`)}>
                <td><Link to={`/finance/${i.id}`} className="k-link">{i.number}</Link></td>
                <td>{i.customer_name ?? <span className="k-muted">—</span>}</td>
                <td>{i.issue_date}</td>
                <td className={cx(isLate(i) && 'one-late')}>{i.due_date ?? '—'}</td>
                <td><Badge tone={isLate(i) ? 'err' : STATUS_TONE[i.status]}>{isLate(i) ? 'overdue' : i.status}</Badge></td>
                <td className="one-num"><strong>{rands(i.total)}</strong></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>
      {builder && <InvoiceBuilder kind={builder} onClose={() => { setBuilder(null); if (query.get('new')) navigate('/finance', { replace: true }) }} onSaved={(i) => { setBuilder(null); navigate(`/finance/${i.id}`) }} />}
      {expense && <ExpenseForm onClose={() => setExpense(false)} onSaved={() => { setExpense(false); exps.reload(); sum.reload(); setTab('expenses') }} />}
    </div>
  )
}

export function InvoiceBuilder({ kind, onClose, onSaved, customerId: initialCustomer }: { kind: 'invoice' | 'quote'; onClose: () => void; onSaved: (i: Invoice) => void; customerId?: string }) {
  const { data: contacts } = useAsync(() => get<Contact[]>('/api/one/contacts'), [])
  const { data: projects } = useAsync(() => get<Project[]>('/api/one/projects'), [])
  const [customerId, setCustomerId] = useState(initialCustomer ?? '')
  const [projectId, setProjectId] = useState('')
  const [items, setItems] = useState<(Omit<LineItem, 'unitPrice'> & { price: string })[]>([{ description: '', qty: 1, price: '' }])
  const [dueDate, setDueDate] = useState(plusDays(kind === 'quote' ? 30 : 14))
  const [notes, setNotes] = useState(kind === 'invoice' ? 'Payment via EFT. Please use the invoice number as reference.' : 'Quote valid for 30 days.')
  const { busy, run } = useAction()
  const parsed = items.map((i) => ({ description: i.description.trim(), qty: Number(i.qty) || 0, unitPrice: Math.round(Number(i.price || 0) * 100) }))
  const totals = useMemo(() => invoiceTotals(parsed.filter((i) => i.qty > 0)), [parsed])
  const valid = parsed.some((i) => i.description && i.qty > 0) && parsed.every((i) => !i.description || i.qty > 0)
  const set = (idx: number, patchItem: Partial<(typeof items)[number]>) => setItems((xs) => xs.map((x, i) => (i === idx ? { ...x, ...patchItem } : x)))
  const save = async () => {
    const r = await run(() => post<Invoice>('/api/one/invoices', { kind, customerId: customerId || null, projectId: projectId || null, items: parsed.filter((i) => i.description && i.qty > 0), dueDate, notes }), `${kind === 'quote' ? 'Quote' : 'Invoice'} drafted`)
    if (r) onSaved(r)
  }
  return (
    <Modal open wide onClose={onClose} title={kind === 'quote' ? 'New quote' : 'New invoice'}
      footer={<><span className="one-total-chip">Total <strong>{rands(totals.total)}</strong></span><button className="k-btn k-btn-primary" disabled={busy || !valid} onClick={save}>Save draft</button></>}>
      <div className="k-stack">
        <div className="k-grid-2">
          <Field label="Client"><select value={customerId} onChange={(e) => setCustomerId(e.target.value)}><option value="">— Select client —</option>{contacts?.map((c) => <option key={c.id} value={c.id}>{c.company ? `${c.company} (${c.name})` : c.name}</option>)}</select></Field>
          <Field label="Project"><select value={projectId} onChange={(e) => setProjectId(e.target.value)}><option value="">None</option>{projects?.filter((p) => !p.system).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        </div>
        <div className="one-lines" role="table" aria-label="Line items">
          <div className="one-line one-line-head" role="row"><span>Description</span><span>Qty</span><span>Unit price (R)</span><span className="one-num">Amount</span><span /></div>
          {items.map((it, idx) => (
            <div className="one-line" role="row" key={idx}>
              <input aria-label={`Item ${idx + 1} description`} value={it.description} onChange={(e) => set(idx, { description: e.target.value })} placeholder="Logo design" />
              <input aria-label={`Item ${idx + 1} quantity`} type="number" min={0} step="any" value={it.qty} onChange={(e) => set(idx, { qty: Number(e.target.value) })} />
              <input aria-label={`Item ${idx + 1} unit price`} type="number" min={0} step="0.01" value={it.price} onChange={(e) => set(idx, { price: e.target.value })} placeholder="0.00" />
              <span className="one-num">{rands(Math.round((Number(it.qty) || 0) * Math.round(Number(it.price || 0) * 100)))}</span>
              <button className="k-icon-btn one-xs" aria-label={`Remove item ${idx + 1}`} disabled={items.length === 1} onClick={() => setItems((xs) => xs.filter((_, i) => i !== idx))}>✕</button>
            </div>
          ))}
          <button className="k-btn k-btn-ghost k-btn-sm" onClick={() => setItems((xs) => [...xs, { description: '', qty: 1, price: '' }])}>＋ Add line</button>
        </div>
        <div className="one-totals">
          <span>Subtotal</span><span>{rands(totals.subtotal)}</span>
          <span>VAT ({VAT_RATE * 100}%)</span><span>{rands(totals.vat)}</span>
          <strong>Total</strong><strong>{rands(totals.total)}</strong>
        </div>
        <div className="k-grid-2">
          <Field label={kind === 'quote' ? 'Valid until' : 'Due date'}><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></Field>
          <Field label="Notes"><input value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        </div>
      </div>
    </Modal>
  )
}

function ExpenseForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { data: projects } = useAsync(() => get<Project[]>('/api/one/projects'), [])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('other')
  const [projectId, setProjectId] = useState('')
  const [spentAt, setSpentAt] = useState(today())
  const { busy, run } = useAction()
  const save = async () => {
    const r = await run(() => post('/api/one/expenses', { description, amount: Math.round(Number(amount) * 100), category, projectId: projectId || null, spentAt }), 'Expense logged')
    if (r) onSaved()
  }
  return (
    <Modal open onClose={onClose} title="Log an expense" footer={<button className="k-btn k-btn-primary" disabled={busy || !description.trim() || !(Number(amount) > 0)} onClick={save}>Save</button>}>
      <div className="k-stack">
        <Field label="What was it?"><input autoFocus value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Adobe licence" /></Field>
        <div className="k-grid-2">
          <Field label="Amount (R, incl. VAT)"><input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Date"><input type="date" value={spentAt} onChange={(e) => setSpentAt(e.target.value)} /></Field>
          <Field label="Category"><select value={category} onChange={(e) => setCategory(e.target.value)}>{CATS.map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
          <Field label="Project"><select value={projectId} onChange={(e) => setProjectId(e.target.value)}><option value="">None</option>{projects?.filter((p) => !p.system).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        </div>
      </div>
    </Modal>
  )
}

export function InvoicePage({ id }: { id: string }) {
  const { me } = useSession()
  const { data: inv, reload, error } = useAsync(() => get<Invoice>(`/api/one/invoices/${id}`), [id])
  const { busy, run } = useAction()
  useLive((e) => { if (e.type === 'changed' && e.id === id) reload() }, ['invoice'])
  if (!canManage(me)) return <Restricted />
  if (error) return <div className="k-page"><Empty icon="🔍" title="Not found"><Link to="/finance" className="k-btn">Back to finance</Link></Empty></div>
  if (!inv) return <div className="k-page"><Skeleton rows={6} /></div>
  const setStatus = (status: string, msg: string) => run(() => patch(`/api/one/invoices/${id}`, { status }), msg).then(reload)
  const late = isLate(inv)
  return (
    <div className="k-page">
      <div className="k-page-head one-noprint">
        <div><Link to="/finance" className="k-fine one-back">← Finance</Link><h1>{inv.kind === 'quote' ? 'Quote' : 'Invoice'} {inv.number}</h1></div>
        <div className="k-row k-wrap">
          {inv.status === 'draft' && <button className="k-btn k-btn-soft" disabled={busy} onClick={() => setStatus('sent', 'Marked as sent')}>📨 Mark sent</button>}
          {inv.kind === 'invoice' && inv.status === 'sent' && <button className="k-btn k-btn-primary" disabled={busy} onClick={() => setStatus('paid', 'Payment recorded 💰')}>💰 Record payment</button>}
          {inv.kind === 'quote' && inv.status === 'sent' && <>
            <button className="k-btn k-btn-primary" disabled={busy} onClick={() => setStatus('accepted', 'Quote accepted 🎉')}>✓ Accepted</button>
            <button className="k-btn k-btn-ghost" disabled={busy} onClick={() => setStatus('declined', 'Marked declined')}>Declined</button>
          </>}
          {inv.kind === 'quote' && inv.status === 'accepted' && <button className="k-btn k-btn-primary" disabled={busy} onClick={() => run(() => post<Invoice>(`/api/one/invoices/${id}/convert`, {}), 'Invoice created').then((r) => r && navigate(`/finance/${r.id}`))}>🧾 Convert to invoice</button>}
          {inv.kind === 'invoice' && ['draft', 'sent'].includes(inv.status) && <button className="k-btn k-btn-ghost" disabled={busy} onClick={() => confirm('Void this invoice?') && setStatus('void', 'Invoice voided')}>Void</button>}
          {inv.status === 'draft' && <button className="k-icon-btn" aria-label="Delete draft" onClick={() => confirm('Delete this draft?') && run(() => del(`/api/one/invoices/${id}`), 'Draft deleted').then((r) => r && navigate('/finance'))}>🗑</button>}
          <button className="k-btn k-btn-ghost" onClick={() => window.print()}>🖨 Print / PDF</button>
        </div>
      </div>
      <article className="one-invoice">
        <header className="k-row-between">
          <div><span className="one-logo" aria-hidden>1</span><h2>{inv.kind === 'quote' ? 'QUOTATION' : 'TAX INVOICE'}</h2><p className="k-muted">{inv.number}</p></div>
          <div className="one-invoice-meta">
            <Badge tone={late ? 'err' : STATUS_TONE[inv.status]}>{late ? 'overdue' : inv.status}</Badge>
            <p>Issued <strong>{inv.issue_date}</strong></p>
            {inv.due_date && <p>{inv.kind === 'quote' ? 'Valid until' : 'Due'} <strong>{inv.due_date}</strong></p>}
            {inv.paid_at && <p>Paid <strong>{inv.paid_at.slice(0, 10)}</strong></p>}
          </div>
        </header>
        <div className="one-invoice-to"><small className="k-muted">BILL TO</small><strong>{inv.customer_name ?? 'No client'}</strong></div>
        <table className="k-table">
          <thead><tr><th>Description</th><th className="one-num">Qty</th><th className="one-num">Unit</th><th className="one-num">Amount</th></tr></thead>
          <tbody>{inv.items.map((it, i) => <tr key={i}><td>{it.description}</td><td className="one-num">{it.qty}</td><td className="one-num">{rands(it.unitPrice)}</td><td className="one-num">{rands(Math.round(it.qty * it.unitPrice))}</td></tr>)}</tbody>
        </table>
        <div className="one-totals one-totals-right">
          <span>Subtotal</span><span>{rands(inv.subtotal)}</span>
          <span>VAT 15%</span><span>{rands(inv.vat)}</span>
          <strong>Total due</strong><strong>{rands(inv.total)}</strong>
        </div>
        {inv.notes && <p className="k-muted one-invoice-notes">{inv.notes}</p>}
      </article>
    </div>
  )
}
