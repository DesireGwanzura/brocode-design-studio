import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { clock, get, post, timeAgo } from './api.ts'
import { useSession } from './session.tsx'
import { useCalls } from './Calls.tsx'
import { Avatar, Badge, cx, Empty, Modal, useAction, useToast } from './primitives.tsx'

export type Member = { id: string; name: string; avatar: string | null; role: string; online: boolean }
export type Conv = { id: string; kind: string; title: string; ref: string | null; members: Member[]; last: { body: string; sender_id: string | null; created_at: string; kind: string } | null; unread: number; created_at: string; last_message_at: string | null }
export type Msg = { id: string; conversation_id: string; sender_id: string | null; sender_name: string; kind: string; body: string; meta: Record<string, unknown>; created_at: string }

const KIND_ICON: Record<string, string> = { direct: '', group: '👥', order: '📦', support: '🛟', incident: '🚨' }

/** Opens a direct conversation with a user (respecting contact policy) and focuses it in any mounted ChatPanel. */
export async function openChatWith(userId: string) {
  const c = await post<Conv>('/api/chat/conversations', { kind: 'direct', userId })
  window.dispatchEvent(new CustomEvent('k:open-chat', { detail: c.id }))
  return c
}
export const focusConversation = (id: string) => window.dispatchEvent(new CustomEvent('k:open-chat', { detail: id }))

export function useUnreadCount() {
  const { rt, me } = useSession()
  const [n, setN] = useState(0)
  const load = useCallback(() => { if (me) get<Conv[]>('/api/chat/conversations').then((cs) => setN(cs.reduce((t, c) => t + c.unread, 0))).catch(() => {}) }, [me])
  useEffect(() => { load(); const a = rt.on('message', load); const b = rt.on('conversation', load); return () => { a(); b() } }, [rt, load])
  return { unread: n, reload: load }
}

export function ChatPanel({ filter, emptyHint, title = 'Messages' }: { filter?: (c: Conv) => boolean; emptyHint?: string; title?: string }) {
  const { rt, me, can } = useSession()
  const { startCall } = useCalls()
  const toast = useToast()
  const [convs, setConvs] = useState<Conv[]>([])
  const [active, setActive] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState<Record<string, { name: string; at: number }>>({})
  const [draft, setDraft] = useState('')
  const [q, setQ] = useState('')
  const [picker, setPicker] = useState(false)
  const [, force] = useState(0)
  const endRef = useRef<HTMLDivElement>(null)
  const lastTyping = useRef(0)
  const { busy, run } = useAction()

  const loadConvs = useCallback(async () => setConvs(await get<Conv[]>('/api/chat/conversations')), [])
  useEffect(() => { void loadConvs() }, [loadConvs])

  useEffect(() => {
    const onOpen = (e: Event) => { setActive((e as CustomEvent<string>).detail); void loadConvs() }
    window.addEventListener('k:open-chat', onOpen)
    return () => window.removeEventListener('k:open-chat', onOpen)
  }, [loadConvs])

  useEffect(() => {
    if (!active) return
    setMsgs([])
    get<Msg[]>(`/api/chat/conversations/${active}/messages`).then(setMsgs).catch((e) => toast(e.message, 'err'))
    void post(`/api/chat/conversations/${active}/read`).then(() => setConvs((cs) => cs.map((c) => (c.id === active ? { ...c, unread: 0 } : c))))
  }, [active, toast])

  useEffect(() => {
    const offs = [
      rt.on('message', (m) => {
        const msg = m.message as Msg
        if (msg.conversation_id === active) {
          setMsgs((xs) => (xs.some((x) => x.id === msg.id) ? xs : [...xs, msg]))
          void post(`/api/chat/conversations/${active}/read`)
        }
        setTyping((t) => { const { [msg.conversation_id + msg.sender_id]: _, ...rest } = t; return rest })
        setConvs((cs) => {
          const found = cs.find((c) => c.id === msg.conversation_id)
          if (!found) { void loadConvs(); return cs }
          const upd = { ...found, last: msg, last_message_at: msg.created_at, unread: msg.conversation_id === active || msg.sender_id === me?.id ? 0 : found.unread + 1 }
          return [upd, ...cs.filter((c) => c.id !== msg.conversation_id)]
        })
      }),
      rt.on('conversation', () => void loadConvs()),
      rt.on('conversation.removed', (m) => { setConvs((cs) => cs.filter((c) => c.id !== m.conversationId)); setActive((a) => (a === m.conversationId ? null : a)) }),
      rt.on('typing', (m) => setTyping((t) => ({ ...t, [String(m.conversationId) + m.userId]: { name: String(m.name), at: Date.now() } }))),
      rt.on('presence', () => force((x) => x + 1)),
    ]
    const sweep = setInterval(() => setTyping((t) => Object.fromEntries(Object.entries(t).filter(([, v]) => Date.now() - v.at < 4000))), 1500)
    return () => { offs.forEach((o) => o()); clearInterval(sweep) }
  }, [rt, active, me?.id, loadConvs])

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [msgs.length, active])

  const visible = useMemo(() => convs.filter((c) => (!filter || filter(c)) && c.title.toLowerCase().includes(q.toLowerCase())), [convs, filter, q])
  const conv = convs.find((c) => c.id === active)
  const others = conv?.members.filter((m) => m.id !== me?.id) ?? []
  const typers = Object.entries(typing).filter(([k]) => active && k.startsWith(active)).map(([, v]) => v.name)

  async function send(body: string, kind: 'text' | 'location' = 'text', meta?: Record<string, unknown>) {
    if (!active || !body.trim()) return
    const m = await run(() => post<Msg>(`/api/chat/conversations/${active}/messages`, { body, kind, meta }))
    if (m) { setMsgs((xs) => (xs.some((x) => x.id === m.id) ? xs : [...xs, m])); setDraft('') }
  }
  function shareLocation() {
    navigator.geolocation?.getCurrentPosition(
      (pos) => void send('📍 Shared location', 'location', { lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => toast('Location permission denied', 'err'), { enableHighAccuracy: true, timeout: 8000 })
  }
  const isOnline = (id: string) => rt.online.has(id)

  return (
    <div className={cx('k-chat', active && 'has-active')}>
      <aside className="k-chat-list">
        <header className="k-row-between">
          <h2>{title}</h2>
          <button className="k-btn k-btn-sm k-btn-primary" onClick={() => setPicker(true)} aria-label="New conversation">＋ New</button>
        </header>
        <input className="k-search" placeholder="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search conversations" />
        <ul>
          {visible.map((c) => {
            const other = c.kind === 'direct' ? c.members.find((m) => m.id !== me?.id) : undefined
            return (
              <li key={c.id}>
                <button className={cx('k-conv', c.id === active && 'is-active')} onClick={() => setActive(c.id)}>
                  <Avatar name={c.title} src={other?.avatar} online={other ? isOnline(other.id) : undefined} />
                  <div className="k-conv-main">
                    <div className="k-row-between"><strong>{KIND_ICON[c.kind]} {c.title}</strong><small className="k-muted">{timeAgo(c.last_message_at ?? c.created_at)}</small></div>
                    <div className="k-row-between"><span className="k-muted k-ellipsis">{c.last ? c.last.body : 'No messages yet'}</span>{c.unread > 0 && <span className="k-badge-dot">{c.unread}</span>}</div>
                  </div>
                </button>
              </li>
            )
          })}
          {!visible.length && <Empty icon="💬" title="No conversations">{emptyHint ?? 'Start one with the New button.'}</Empty>}
        </ul>
      </aside>

      <section className="k-thread">
        {!conv ? <Empty icon="👋" title="Pick a conversation">Messages are delivered instantly and stay private to members.</Empty> : (
          <>
            <header className="k-thread-head">
              <button className="k-icon-btn k-only-mobile" onClick={() => setActive(null)} aria-label="Back">←</button>
              <Avatar name={conv.title} src={others.length === 1 ? others[0].avatar : null} online={others.length === 1 ? isOnline(others[0].id) : undefined} />
              <div className="k-thread-title">
                <strong>{conv.title}</strong>
                <small className="k-muted">
                  {typers.length ? `${typers.join(', ')} typing…` : others.length === 1 ? (isOnline(others[0].id) ? 'Online' : `${others[0].role}`) : `${conv.members.length} members · ${conv.members.filter((m) => isOnline(m.id)).length} online`}
                </small>
              </div>
              <div className="k-row">
                <button className="k-icon-btn" title="Voice call" aria-label="Voice call" onClick={() => startCall(others.map((o) => o.id).slice(0, 7), 'audio', conv.id)}>📞</button>
                <button className="k-icon-btn" title="Video call" aria-label="Video call" onClick={() => startCall(others.map((o) => o.id).slice(0, 7), 'video', conv.id)}>📹</button>
              </div>
            </header>
            <div className="k-messages" aria-live="polite">
              {msgs.map((m, i) => {
                const mine = m.sender_id === me?.id
                const day = new Date(m.created_at).toDateString()
                const showDay = i === 0 || new Date(msgs[i - 1].created_at).toDateString() !== day
                const grouped = i > 0 && msgs[i - 1].sender_id === m.sender_id && !showDay
                return (
                  <div key={m.id}>
                    {showDay && <div className="k-day">{new Date(m.created_at).toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' })}</div>}
                    {m.kind === 'system' || m.kind === 'call' ? <div className="k-sysmsg">{m.kind === 'call' ? '📞 ' : ''}{m.body}</div> : (
                      <div className={cx('k-bubble-row', mine && 'is-mine', grouped && 'is-grouped')}>
                        {!mine && !grouped && conv.kind !== 'direct' && <span className="k-bubble-author">{m.sender_name}</span>}
                        <div className="k-bubble">
                          {m.kind === 'location' && typeof m.meta.lat === 'number' ? (
                            <a href={`https://www.openstreetmap.org/?mlat=${m.meta.lat}&mlon=${m.meta.lng}#map=17/${m.meta.lat}/${m.meta.lng}`} target="_blank" rel="noreferrer">📍 Location · open map</a>
                          ) : m.body}
                          <time>{clock(m.created_at)}</time>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
              <div ref={endRef} />
            </div>
            <form className="k-composer" onSubmit={(e) => { e.preventDefault(); void send(draft) }}>
              <button type="button" className="k-icon-btn" onClick={shareLocation} title="Share location" aria-label="Share location">📍</button>
              <textarea rows={1} value={draft} placeholder="Write a message…" aria-label="Message"
                onChange={(e) => {
                  setDraft(e.target.value)
                  if (Date.now() - lastTyping.current > 2500) { lastTyping.current = Date.now(); rt.send({ t: 'typing', conversationId: conv.id }) }
                }}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(draft) } }} />
              <button className="k-btn k-btn-primary" disabled={busy || !draft.trim()} aria-label="Send">Send</button>
            </form>
          </>
        )}
      </section>

      <PeoplePicker open={picker} onClose={() => setPicker(false)} allowGroup={can('group_chat') || can('*')}
        onDone={async (ids, title) => {
          const c = ids.length === 1 ? await post<Conv>('/api/chat/conversations', { kind: 'direct', userId: ids[0] }) : await post<Conv>('/api/chat/conversations', { kind: 'group', title, userIds: ids })
          setPicker(false)
          await loadConvs()
          setActive(c.id)
        }} />
    </div>
  )
}

export function PeoplePicker({ open, onClose, onDone, allowGroup = true, cta = 'Start chat' }: { open: boolean; onClose: () => void; onDone: (ids: string[], title: string) => Promise<void>; allowGroup?: boolean; cta?: string }) {
  const [q, setQ] = useState('')
  const [people, setPeople] = useState<{ id: string; name: string; role: string; online: boolean; canContact: boolean; reason: string | null; avatar: string | null }[]>([])
  const [sel, setSel] = useState<string[]>([])
  const [title, setTitle] = useState('')
  const { busy, run } = useAction()
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => get<typeof people>(`/api/chat/directory?q=${encodeURIComponent(q)}`).then(setPeople).catch(() => {}), 150)
    return () => clearTimeout(t)
  }, [q, open])
  useEffect(() => { if (!open) { setSel([]); setTitle(''); setQ('') } }, [open])
  const group = sel.length > 1
  return (
    <Modal open={open} onClose={onClose} title={group ? 'New group' : 'New conversation'}
      footer={<button className="k-btn k-btn-primary" disabled={busy || !sel.length || (group && !title.trim())} onClick={() => run(() => onDone(sel, title.trim()))}>{group ? `Create group (${sel.length + 1})` : cta}</button>}>
      <div className="k-stack">
        {group && <input placeholder="Group name" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Group name" autoFocus />}
        <input placeholder="Search people by name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" />
        {!allowGroup && <p className="k-fine">Group chats are on paid plans. Pick one person, or upgrade.</p>}
        <ul className="k-list k-people">
          {people.map((p) => {
            const on = sel.includes(p.id)
            return (
              <li key={p.id}>
                <button className={cx('k-person', on && 'is-active')} disabled={!p.canContact} title={p.reason ?? ''}
                  onClick={() => setSel((s) => (on ? s.filter((x) => x !== p.id) : allowGroup ? [...s, p.id] : [p.id]))}>
                  <Avatar name={p.name} src={p.avatar} size={32} online={p.online} />
                  <span className="k-person-main"><strong>{p.name}</strong><small className="k-muted">{p.canContact ? p.role : p.reason}</small></span>
                  {on ? <Badge tone="accent">✓</Badge> : !p.canContact && <Badge tone="neutral">🔒</Badge>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </Modal>
  )
}
