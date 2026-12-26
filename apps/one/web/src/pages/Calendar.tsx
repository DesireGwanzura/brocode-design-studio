import { useMemo, useState } from 'react'
import { Avatar, cx, del, Field, get, Modal, post, useAction, useAsync, useCalls, useSession } from '@kasi/ui'
import { fromLocalInput, toLocalInput, useLive, usePeople, type Meeting, type Status } from '../lib.ts'
import { openTask } from './Projects.tsx'
import { Skeleton } from './Skeleton.tsx'

type CalTask = { id: string; title: string; status: Status; priority: string; due_at: string; assignee_name: string | null; project_color: string | null }

/** Starts (or joins) a meeting's group video call with all attendees. */
export async function startMeeting(id: string, startCall: (ids: string[], media: 'audio' | 'video', conv?: string) => Promise<void>) {
  const r = await post<{ conversationId: string; userIds: string[] }>(`/api/one/meetings/${id}/start`, {})
  await startCall(r.userIds, 'video', r.conversationId)
}

const startOfWeek = (d: Date) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x }
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const hm = (iso: string) => new Date(iso).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })

export function CalendarPage() {
  const { me, can } = useSession()
  const { startCall } = useCalls()
  const [week, setWeek] = useState(() => startOfWeek(new Date()))
  const [creating, setCreating] = useState<Date | null>(null)
  const [view, setView] = useState<'week' | 'agenda'>(() => (matchMedia?.('(max-width: 760px)').matches ? 'agenda' : 'week'))
  const from = week.toISOString()
  const to = addDays(week, view === 'week' ? 7 : 21).toISOString()
  const { data, loading, reload } = useAsync(() => get<{ tasks: CalTask[]; meetings: Meeting[] }>(`/api/one/calendar?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`), [from, to])
  const { run } = useAction()
  useLive(reload, ['meeting', 'task'])
  const days = useMemo(() => Array.from({ length: view === 'week' ? 7 : 21 }, (_, i) => addDays(week, i)), [week, view])
  const today = new Date()

  const meetingCard = (m: Meeting) => {
    const at = new Date(m.starts_at)
    const live = Date.now() >= at.getTime() - 10 * 60_000 && Date.now() <= at.getTime() + m.duration_min * 60_000
    return (
      <div key={m.id} className={cx('one-cal-meet', live && 'is-live')}>
        <div className="k-row-between"><strong className="k-ellipsis">{m.title}</strong>{(m.created_by === me?.id) && <button className="k-icon-btn one-xs" aria-label={`Cancel ${m.title}`} onClick={() => confirm('Cancel this meeting?') && run(() => del(`/api/one/meetings/${m.id}`), 'Meeting cancelled')}>✕</button>}</div>
        <small>{hm(m.starts_at)} · {m.duration_min}m</small>
        <div className="one-avatars">{m.attendees.slice(0, 4).map((a) => <Avatar key={a.id} name={a.name} size={20} online={a.online} />)}{m.attendees.length > 4 && <small>+{m.attendees.length - 4}</small>}</div>
        <button className="k-btn k-btn-sm k-btn-primary" disabled={!can('video_calls')} title={can('video_calls') ? 'Start group video call' : 'Video meetings are on Business'}
          onClick={() => run(() => startMeeting(m.id, startCall))}>🎥 {live ? 'Join now' : 'Start meeting'}</button>
      </div>
    )
  }
  const taskChip = (t: CalTask) => (
    <button key={t.id} className={cx('one-cal-task', t.status === 'done' && 'is-done')} onClick={() => openTask(t.id)} style={{ ['--proj' as string]: t.project_color ?? 'var(--k-accent)' }}>
      {t.status === 'done' ? '✓' : '○'} <span className="k-ellipsis">{t.title}</span>
    </button>
  )

  return (
    <div className="k-page one-wide">
      <div className="k-page-head">
        <div><h1>Calendar</h1><p className="k-muted">{week.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })} · tasks due and team meetings</p></div>
        <div className="k-row k-wrap">
          <div className="k-seg k-seg-sm" role="tablist">
            <button role="tab" aria-selected={view === 'week'} className={cx(view === 'week' && 'is-active')} onClick={() => setView('week')}>Week</button>
            <button role="tab" aria-selected={view === 'agenda'} className={cx(view === 'agenda' && 'is-active')} onClick={() => setView('agenda')}>Agenda</button>
          </div>
          <button className="k-icon-btn" aria-label="Previous week" onClick={() => setWeek((w) => addDays(w, -7))}>‹</button>
          <button className="k-btn k-btn-sm" onClick={() => setWeek(startOfWeek(new Date()))}>Today</button>
          <button className="k-icon-btn" aria-label="Next week" onClick={() => setWeek((w) => addDays(w, 7))}>›</button>
          <button className="k-btn k-btn-primary" onClick={() => setCreating(new Date())}>＋ Meeting</button>
        </div>
      </div>
      {loading && !data ? <Skeleton board /> : view === 'week' ? (
        <div className="one-week">
          {days.map((d) => {
            const ms = (data?.meetings ?? []).filter((m) => sameDay(new Date(m.starts_at), d))
            const ts = (data?.tasks ?? []).filter((t) => sameDay(new Date(t.due_at), d))
            return (
              <section key={d.toISOString()} className={cx('one-day', sameDay(d, today) && 'is-today', d < addDays(today, 0) && !sameDay(d, today) && 'is-past')}>
                <header>
                  <span>{d.toLocaleDateString('en-ZA', { weekday: 'short' })}</span><strong>{d.getDate()}</strong>
                  <button className="k-icon-btn one-xs" aria-label={`Schedule on ${d.toDateString()}`} onClick={() => setCreating(d)}>＋</button>
                </header>
                <div className="one-day-body">{ms.map(meetingCard)}{ts.map(taskChip)}</div>
              </section>
            )
          })}
        </div>
      ) : (
        <div className="one-agenda">
          {days.map((d) => {
            const ms = (data?.meetings ?? []).filter((m) => sameDay(new Date(m.starts_at), d))
            const ts = (data?.tasks ?? []).filter((t) => sameDay(new Date(t.due_at), d))
            if (!ms.length && !ts.length) return null
            return (
              <section key={d.toISOString()} className={cx('one-agenda-day', sameDay(d, today) && 'is-today')}>
                <h3>{sameDay(d, today) ? 'Today' : d.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'short' })}</h3>
                <div className="one-agenda-items">{ms.map(meetingCard)}{ts.map(taskChip)}</div>
              </section>
            )
          })}
        </div>
      )}
      {creating && <MeetingForm day={creating} onClose={() => setCreating(null)} onSaved={() => { setCreating(null); reload() }} />}
    </div>
  )
}

function MeetingForm({ day, onClose, onSaved }: { day: Date; onClose: () => void; onSaved: () => void }) {
  const { me } = useSession()
  const people = usePeople().filter((p) => p.id !== me?.id)
  const initial = new Date(day); initial.setHours(Math.max(new Date().getHours() + 1, 9), 0, 0, 0)
  const [title, setTitle] = useState('')
  const [when, setWhen] = useState(toLocalInput(initial.toISOString()))
  const [dur, setDur] = useState(30)
  const [ids, setIds] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const { busy, run } = useAction()
  const save = async () => {
    const r = await run(() => post('/api/one/meetings', { title, startsAt: fromLocalInput(when), durationMin: dur, attendeeIds: ids, notes: notes || undefined }), 'Meeting scheduled — invites sent')
    if (r) onSaved()
  }
  return (
    <Modal open onClose={onClose} title="Schedule a meeting" footer={<button className="k-btn k-btn-primary" disabled={busy || !title.trim() || !when} onClick={save}>Schedule</button>}>
      <div className="k-stack">
        <Field label="Title"><input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekly stand-up" /></Field>
        <div className="k-grid-2">
          <Field label="Starts"><input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></Field>
          <Field label="Duration"><select value={dur} onChange={(e) => setDur(Number(e.target.value))}>{[15, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} min</option>)}</select></Field>
        </div>
        <fieldset className="one-people-pick"><legend className="k-fine">Attendees ({ids.length})</legend>
          {people.map((p) => {
            const on = ids.includes(p.id)
            return <button type="button" key={p.id} aria-pressed={on} className={cx('k-chip', on && 'is-active')} onClick={() => setIds((x) => (on ? x.filter((y) => y !== p.id) : [...x, p.id]))}>{p.name.split(' ')[0]}</button>
          })}
        </fieldset>
        <Field label="Agenda / notes"><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      </div>
    </Modal>
  )
}
