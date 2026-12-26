import { useEffect, useRef, useState } from 'react'
import { get, useSession } from '@kasi/ui'

export type Task = {
  id: string; project_id: string | null; title: string; description: string; status: Status; priority: Priority; assignee_id: string | null; due_at: string | null
  tags: string[]; position: number; source: string; ref: string | null; created_by: string | null; created_at: string; updated_at: string; completed_at: string | null
  assignee_name?: string | null; assignee_avatar?: string | null; project_name?: string | null; project_color?: string | null; comments?: number
}
export type Status = 'todo' | 'doing' | 'review' | 'done'
export type Priority = 'low' | 'medium' | 'high' | 'urgent'
export type Project = { id: string; name: string; description: string | null; color: string; customer_id: string | null; customer_name?: string | null; status: string; conversation_id: string | null; system: number; budget?: number; tasks?: number; done?: number; overdue?: number; spent?: number; created_at: string }
export type Person = { id: string; name: string; email: string | null; avatar: string | null; role: string; title: string | null; department: string | null; phone: string | null; bot: boolean; online: boolean; openTasks: number; last_seen_at: string | null }
export type Contact = { id: string; name: string; company: string | null; email: string | null; phone: string | null; stage: Stage; value: number; tags: string[]; notes: string | null; owner_id: string | null; owner_name?: string | null; follow_up_at: string | null; created_at: string; updated_at: string }
export type Stage = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'
export type Doc = { id: string; title: string; body: string; icon: string; project_id: string | null; customer_id: string | null; visibility: 'workspace' | 'private'; pinned: number; created_by: string | null; updated_at: string; created_at: string; author?: string | null; editor?: string | null; project_name?: string | null }
export type LineItem = { description: string; qty: number; unitPrice: number }
export type Invoice = { id: string; kind: 'quote' | 'invoice'; number: string; customer_id: string | null; customer_name: string | null; project_id: string | null; status: string; issue_date: string; due_date: string | null; items: LineItem[]; subtotal: number; vat: number; total: number; notes: string | null; paid_at: string | null; created_at: string }
export type Meeting = { id: string; title: string; starts_at: string; duration_min: number; attendee_ids: string[]; attendees: { id: string; name: string; online: boolean }[]; conversation_id: string | null; notes: string | null; created_by: string | null }
export type Activity = { id: string; actor_id: string | null; actor_name: string | null; kind: string; text: string; ref_type: string | null; ref_id: string | null; created_at: string }
export type Notification = { id: string; kind: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string }
export type Incident = { id: string; title: string; severity: string | null; status: string; summary?: string | null; opened_at: string; resolved_at?: string | null; task_id: string | null; conversation_id: string | null }

export const STATUSES: { id: Status; label: string; icon: string }[] = [
  { id: 'todo', label: 'To do', icon: '○' }, { id: 'doing', label: 'In progress', icon: '◐' }, { id: 'review', label: 'Review', icon: '◑' }, { id: 'done', label: 'Done', icon: '●' },
]
export const PRIORITY: Record<Priority, { label: string; tone: 'neutral' | 'ok' | 'warn' | 'err' | 'accent' }> = {
  low: { label: 'Low', tone: 'neutral' }, medium: { label: 'Medium', tone: 'accent' }, high: { label: 'High', tone: 'warn' }, urgent: { label: 'Urgent', tone: 'err' },
}
export const STAGES: { id: Stage; label: string; color: string }[] = [
  { id: 'lead', label: 'Lead', color: '#94a3b8' }, { id: 'qualified', label: 'Qualified', color: '#6366f1' }, { id: 'proposal', label: 'Proposal', color: '#8b5cf6' },
  { id: 'negotiation', label: 'Negotiation', color: '#f59e0b' }, { id: 'won', label: 'Won', color: '#10b981' }, { id: 'lost', label: 'Lost', color: '#ef4444' },
]

export type Theme = 'light' | 'dark'
export const storedTheme = (): Theme => {
  try {
    const t = localStorage.getItem('one:theme')
    if (t === 'light' || t === 'dark') return t
    return matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch { return 'light' }
}
export function applyTheme(t: Theme) {
  document.documentElement.dataset.kTheme = t
  try { localStorage.setItem('one:theme', t) } catch { /* private mode */ }
}

export const isToday = (iso: string | null) => !!iso && new Date(iso).toDateString() === new Date().toDateString()
export const isOverdue = (iso: string | null, status?: string) => !!iso && status !== 'done' && new Date(iso).getTime() < Date.now()
export function dueLabel(iso: string | null) {
  if (!iso) return ''
  const d = new Date(iso)
  const days = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86_400_000)
  const time = d.getHours() || d.getMinutes() ? ` ${d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}` : ''
  if (days === 0) return `Today${time}`
  if (days === 1) return `Tomorrow${time}`
  if (days === -1) return `Yesterday${time}`
  if (days > 1 && days < 7) return d.toLocaleDateString('en-ZA', { weekday: 'long' }) + time
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })
}
export const toLocalInput = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}
export const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null)
export const rands = (cents: number) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(cents / 100)
export const compactRands = (cents: number) => (cents >= 100_000_00 ? `R${(cents / 100_000_00).toFixed(1)}m` : cents >= 1_000_00 ? `R${Math.round(cents / 1_000_00)}k` : rands(cents))
export const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }

export type LiveEvent = { type: 'changed'; entity: string; id: string; action: string } | { type: 'activity'; item: Activity }
const LIVE = 'one:live'

/**
 * Subscribes once to this workspace's topic (one:<accountId>) and re-broadcasts on window. The UI kit's
 * Realtime keeps one entry per topic, so several components subscribing directly would unsubscribe each other.
 */
export function useLiveBridge() {
  const { rt, me } = useSession()
  useEffect(() => {
    if (!me?.accountId) return
    peopleCache = null
    return rt.subscribe(`one:${me.accountId}`, (data) => window.dispatchEvent(new CustomEvent(LIVE, { detail: data })))
  }, [rt, me?.accountId])
}

/** Calls back on live workspace changes (optionally only for some entities), coalescing bursts. */
export function useLive(fn: (e: LiveEvent) => void, entities?: string[]) {
  const ref = useRef(fn)
  ref.current = fn
  const key = entities?.join(',') ?? '*'
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const on = (ev: Event) => {
      const e = (ev as CustomEvent<LiveEvent>).detail
      if (key !== '*' && (e.type !== 'changed' || !key.split(',').includes(e.entity))) return
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => ref.current(e), 150)
    }
    window.addEventListener(LIVE, on)
    return () => { window.removeEventListener(LIVE, on); if (timer) clearTimeout(timer) }
  }, [key])
}

export const canManage = (me: { role: string; accountRole: string } | null) => !!me && (me.role === 'owner' || me.accountRole === 'admin' || me.accountRole === 'manager')

let peopleCache: Promise<Person[]> | null = null
/** Workspace people, shared across components and refreshed on people changes. */
export function usePeople() {
  const [people, setPeople] = useState<Person[]>([])
  useEffect(() => {
    let alive = true
    peopleCache ??= get<Person[]>('/api/one/people').catch(() => { peopleCache = null; return [] })
    void peopleCache.then((p) => alive && setPeople(p))
    return () => { alive = false }
  }, [])
  useLive(() => { peopleCache = get<Person[]>('/api/one/people'); void peopleCache.then(setPeople) }, ['people'])
  return people
}
export const resetPeopleCache = () => { peopleCache = null }
