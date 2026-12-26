import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CommunicationsHub, EmailVerificationScreen } from './Communications.tsx'
import { useSession } from './session.tsx'
import { Avatar, cx, useToast } from './primitives.tsx'

type Person = { id: string; name: string; avatar: string | null; joined: boolean }
type CallInfo = { id: string; conversationId: string | null; startedBy: string; media: 'audio' | 'video'; title: string; people: Person[]; startedAt: number }
type Peer = { pc: RTCPeerConnection; stream: MediaStream | null; state: string }

type CallCtx = {
  startCall: (userIds: string[], media: 'audio' | 'video', conversationId?: string) => Promise<void>
  inCall: boolean
}
const Ctx = createContext<CallCtx>({ startCall: async () => {}, inCall: false })
export const useCalls = () => useContext(Ctx)

/** Ring tone generated with WebAudio so we ship no audio assets. */
function useRinger() {
  const ref = useRef<{ ctx: AudioContext; timer: ReturnType<typeof setInterval> } | null>(null)
  const stop = useCallback(() => { if (ref.current) { clearInterval(ref.current.timer); void ref.current.ctx.close(); ref.current = null } }, [])
  const start = useCallback(() => {
    stop()
    try {
      const ctx = new AudioContext()
      const beep = () => {
        for (const [f, at] of [[880, 0], [660, 0.18]] as const) {
          const o = ctx.createOscillator(), g = ctx.createGain()
          o.frequency.value = f
          g.gain.setValueAtTime(0.0001, ctx.currentTime + at)
          g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + at + 0.02)
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.16)
          o.connect(g).connect(ctx.destination)
          o.start(ctx.currentTime + at)
          o.stop(ctx.currentTime + at + 0.17)
        }
      }
      beep()
      ref.current = { ctx, timer: setInterval(beep, 1500) }
    } catch { /* autoplay blocked */ }
  }, [stop])
  useEffect(() => stop, [stop])
  return useMemo(() => ({ start, stop }), [start, stop])
}

export function CallProvider({ children }: { children: ReactNode }) {
  const { rt, me, config } = useSession()
  const toast = useToast()
  const ringer = useRinger()
  const [incoming, setIncoming] = useState<{ call: CallInfo; from: { id: string; name: string } } | null>(null)
  const [call, setCall] = useState<CallInfo | null>(null)
  const [local, setLocal] = useState<MediaStream | null>(null)
  const [peers, setPeers] = useState<Record<string, Peer>>({})
  const [muted, setMuted] = useState(false)
  const [camOff, setCamOff] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [mini, setMini] = useState(false)
  const peersRef = useRef<Record<string, Peer>>({})
  const localRef = useRef<MediaStream | null>(null)
  const callRef = useRef<CallInfo | null>(null)
  const screenRef = useRef<MediaStream | null>(null)
  callRef.current = call

  const updatePeer = (uid: string, patch: Partial<Peer>) => {
    peersRef.current = { ...peersRef.current, [uid]: { ...peersRef.current[uid], ...patch } }
    setPeers(peersRef.current)
  }

  const cleanup = useCallback(() => {
    Object.values(peersRef.current).forEach((p) => p.pc.close())
    peersRef.current = {}
    setPeers({})
    localRef.current?.getTracks().forEach((t) => t.stop())
    screenRef.current?.getTracks().forEach((t) => t.stop())
    localRef.current = null
    screenRef.current = null
    callRef.current = null
    setLocal(null)
    setCall(null)
    setMuted(false); setCamOff(false); setSharing(false); setMini(false)
    ringer.stop()
  }, [ringer])

  useEffect(() => () => {
    if (callRef.current) rt.send({ t: 'call.leave', callId: callRef.current.id })
    cleanup()
  }, [rt, cleanup, me?.id])

  async function getMedia(media: 'audio' | 'video') {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: media === 'video' ? { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } : false })
      localRef.current = s
      setLocal(s)
      return s
    } catch {
      toast(media === 'video' ? 'Allow camera and microphone access to video call' : 'Allow microphone access to call', 'err')
      return null
    }
  }

  function makePeer(uid: string, callId: string) {
    const pc = new RTCPeerConnection({ iceServers: config?.turn ?? [{ urls: 'stun:stun.l.google.com:19302' }] })
    localRef.current?.getTracks().forEach((t) => pc.addTrack(t, localRef.current!))
    pc.onicecandidate = (e) => e.candidate && rt.send({ t: 'call.signal', callId, to: uid, data: { type: 'ice', candidate: e.candidate.toJSON() } })
    pc.ontrack = (e) => updatePeer(uid, { stream: e.streams[0] ?? new MediaStream([e.track]) })
    pc.onconnectionstatechange = () => updatePeer(uid, { state: pc.connectionState })
    updatePeer(uid, { pc, stream: null, state: 'connecting' })
    return pc
  }

  useEffect(() => {
    const offs = [
      rt.on('connection', (m) => {
        if (!m.connected) {
          if (callRef.current) toast('Call ended: connection lost', 'err')
          setIncoming(null)
          cleanup()
        }
      }),
      rt.on('call.ring', (m) => {
        const c = m.call as CallInfo
        if (callRef.current) { rt.send({ t: 'call.reject', callId: c.id }); return }
        setIncoming({ call: c, from: m.from as { id: string; name: string } })
        ringer.start()
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification(`${(m.from as { name: string }).name} is calling`, { body: c.media === 'video' ? 'Video call' : 'Voice call' })
      }),
      rt.on('call.started', (m) => setCall(m.call as CallInfo)),
      rt.on('call.updated', (m) => setCall(m.call as CallInfo)),
      rt.on('call.joined.self', async (m) => {
        const c = m.call as CallInfo
        setCall(c)
        for (const uid of m.peers as string[]) {
          const pc = makePeer(uid, c.id)
          const offer = await pc.createOffer()
          await pc.setLocalDescription(offer)
          rt.send({ t: 'call.signal', callId: c.id, to: uid, data: { type: 'offer', sdp: offer } })
        }
      }),
      rt.on('call.joined', (m) => {
        setCall(m.call as CallInfo)
        ringer.stop()
        if (!peersRef.current[m.userId as string]) makePeer(m.userId as string, m.callId as string)
      }),
      rt.on('call.signal', async (m) => {
        const from = m.from as string
        const data = m.data as { type: string; sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit }
        const pc = peersRef.current[from]?.pc ?? makePeer(from, m.callId as string)
        try {
          if (data.type === 'offer' && data.sdp) {
            await pc.setRemoteDescription(data.sdp)
            const ans = await pc.createAnswer()
            await pc.setLocalDescription(ans)
            rt.send({ t: 'call.signal', callId: m.callId, to: from, data: { type: 'answer', sdp: ans } })
          } else if (data.type === 'answer' && data.sdp) await pc.setRemoteDescription(data.sdp)
          else if (data.type === 'ice' && data.candidate) await pc.addIceCandidate(data.candidate)
        } catch (e) { console.warn('signal error', e) }
      }),
      rt.on('call.left', (m) => {
        const uid = m.userId as string
        peersRef.current[uid]?.pc.close()
        const { [uid]: _gone, ...rest } = peersRef.current
        peersRef.current = rest
        setPeers(rest)
      }),
      rt.on('call.rejected', (m) => toast(`${m.name} declined`, 'info')),
      rt.on('call.answered.elsewhere', () => { setIncoming(null); ringer.stop() }),
      rt.on('call.ended', (m) => {
        setIncoming((i) => (i?.call.id === m.callId ? null : i))
        ringer.stop()
        if (callRef.current?.id === m.callId) { cleanup(); toast('Call ended') }
        else if (m.missed) toast('Missed call')
      }),
      rt.on('error', (m) => {
        if (String(m.operation ?? '').startsWith('call.') || String(m.code ?? '').match(/upgrade|limit|contact/)) {
          toast(String(m.message), 'err')
          if (!Object.keys(peersRef.current).length) cleanup()
        }
      }),
    ]
    return () => offs.forEach((o) => o())
  }, [rt, cleanup, ringer, toast])

  const startCall = useCallback(async (userIds: string[], media: 'audio' | 'video', conversationId?: string) => {
    if (callRef.current) return toast('You are already in a call', 'err')
    const s = await getMedia(media)
    if (!s) return
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission()
    rt.send({ t: 'call.invite', to: userIds, media, conversationId })
  }, [rt, toast])

  async function accept() {
    if (!incoming) return
    ringer.stop()
    const s = await getMedia(incoming.call.media)
    if (!s) return
    setCall(incoming.call)
    rt.send({ t: 'call.accept', callId: incoming.call.id })
    setIncoming(null)
  }
  function decline() {
    if (incoming) rt.send({ t: 'call.reject', callId: incoming.call.id })
    setIncoming(null)
    ringer.stop()
  }
  function hangup() {
    if (call) rt.send({ t: 'call.leave', callId: call.id })
    cleanup()
  }
  function toggleMute() {
    localRef.current?.getAudioTracks().forEach((t) => (t.enabled = muted))
    setMuted(!muted)
  }
  function toggleCam() {
    localRef.current?.getVideoTracks().forEach((t) => (t.enabled = camOff))
    setCamOff(!camOff)
  }
  async function toggleShare() {
    const replace = (track: MediaStreamTrack | null) => Object.values(peersRef.current).forEach((p) => p.pc.getSenders().find((s) => s.track?.kind === 'video')?.replaceTrack(track))
    if (sharing) {
      screenRef.current?.getTracks().forEach((t) => t.stop())
      screenRef.current = null
      replace(localRef.current?.getVideoTracks()[0] ?? null)
      setLocal(localRef.current)
      setSharing(false)
      return
    }
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: true })
      screenRef.current = s
      const track = s.getVideoTracks()[0]
      replace(track)
      track.onended = () => { replace(localRef.current?.getVideoTracks()[0] ?? null); setSharing(false); setLocal(localRef.current) }
      setLocal(new MediaStream([track, ...(localRef.current?.getAudioTracks() ?? [])]))
      setSharing(true)
    } catch { /* cancelled */ }
  }

  const [adding, setAdding] = useState(false)
  const others = call?.people.filter((p) => p.id !== me?.id) ?? []
  const elapsed = useElapsed(call && Object.keys(peers).length ? call.startedAt : null)

  return (
    <Ctx.Provider value={{ startCall, inCall: !!call }}>
      {me?.email && !me.emailVerified && config?.requiresEmailVerification ? <EmailVerificationScreen /> : children}
      {me && !(config?.requiresEmailVerification && me.email && !me.emailVerified) && !call && <CommunicationsHub key={me.id} />}
      {incoming && (
        <div className="k-call-incoming" role="alertdialog" aria-label="Incoming call">
          <div className="k-call-pulse"><Avatar name={incoming.from.name} size={64} /></div>
          <div>
            <strong>{incoming.from.name}</strong>
            <p className="k-muted">{incoming.call.media === 'video' ? '📹 Video call' : '📞 Voice call'}{incoming.call.people.length > 2 ? ` · ${incoming.call.people.length} people` : ''}{incoming.call.title ? ` · ${incoming.call.title}` : ''}</p>
          </div>
          <div className="k-row">
            <button className="k-round k-round-red" onClick={decline} aria-label="Decline">✕</button>
            <button className="k-round k-round-green" onClick={accept} aria-label="Accept">{incoming.call.media === 'video' ? '📹' : '📞'}</button>
          </div>
        </div>
      )}
      {call && (
        <div className={cx('k-call', mini && 'is-mini', call.media === 'audio' && 'is-audio')} role="dialog" aria-label="Call">
          <header className="k-call-head">
            <div><strong>{call.title || others.map((o) => o.name).join(', ')}</strong><span className="k-muted">{Object.keys(peers).length ? elapsed : 'Ringing…'}</span></div>
            <button className="k-icon-btn" onClick={() => setMini(!mini)} aria-label={mini ? 'Expand call' : 'Minimise call'}>{mini ? '⤢' : '⤡'}</button>
          </header>
          <div className={cx('k-call-grid', `n-${Math.min(4, Object.keys(peers).length + 1)}`)}>
            {others.map((p) => {
              const peer = peers[p.id]
              return <Tile key={p.id} name={p.name} stream={peer?.stream ?? null} video={call.media === 'video'} status={!peer ? (p.joined ? 'joining' : 'ringing') : peer.state} />
            })}
            <Tile name={`${me?.name ?? 'You'} (you)`} stream={local} video={call.media === 'video' && !camOff} muted self />
          </div>
          <footer className="k-call-bar">
            <button className={cx('k-round', muted && 'is-off')} onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted}>{muted ? '🔇' : '🎙️'}</button>
            {call.media === 'video' && <button className={cx('k-round', camOff && 'is-off')} onClick={toggleCam} aria-label={camOff ? 'Camera on' : 'Camera off'} aria-pressed={camOff}>{camOff ? '🚫' : '📷'}</button>}
            {call.media === 'video' && 'getDisplayMedia' in (navigator.mediaDevices ?? {}) && <button className={cx('k-round', sharing && 'is-on')} onClick={toggleShare} aria-label="Share screen" aria-pressed={sharing}>🖥️</button>}
            <button className="k-round" onClick={() => setAdding(true)} aria-label="Add people">➕</button>
            <button className="k-round k-round-red" onClick={hangup} aria-label="Leave call">📵</button>
          </footer>
          {adding && <AddToCall callId={call.id} exclude={call.people.map((p) => p.id)} onClose={() => setAdding(false)} />}
        </div>
      )}
    </Ctx.Provider>
  )
}

function useElapsed(since: number | null) {
  const [, tick] = useState(0)
  useEffect(() => { if (!since) return; const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t) }, [since])
  if (!since) return ''
  const s = Math.floor((Date.now() - since) / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function Tile({ name, stream, video, muted, self, status }: { name: string; stream: MediaStream | null; video: boolean; muted?: boolean; self?: boolean; status?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const aref = useRef<HTMLAudioElement>(null)
  const [speaking, setSpeaking] = useState(false)
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream
    if (aref.current) aref.current.srcObject = stream
  }, [stream, video])
  useEffect(() => {
    if (!stream || !stream.getAudioTracks().length) return
    let ctx: AudioContext | null = null
    let raf = 0
    try {
      ctx = new AudioContext()
      const an = ctx.createAnalyser()
      an.fftSize = 256
      ctx.createMediaStreamSource(stream).connect(an)
      const buf = new Uint8Array(an.frequencyBinCount)
      const loop = () => { an.getByteFrequencyData(buf); setSpeaking(buf.reduce((a, b) => a + b, 0) / buf.length > 18); raf = requestAnimationFrame(loop) }
      loop()
    } catch { /* ignore */ }
    return () => { cancelAnimationFrame(raf); void ctx?.close() }
  }, [stream])
  const hasVideo = video && !!stream?.getVideoTracks().some((t) => t.enabled && t.readyState === 'live')
  return (
    <div className={cx('k-tile', speaking && 'is-speaking', self && 'is-self')}>
      {hasVideo ? <video ref={ref} autoPlay playsInline muted={muted} /> : <><Avatar name={name} size={72} />{!self && <audio ref={aref} autoPlay />}</>}
      <span className="k-tile-name">{name}{status && !['connected'].includes(status) && !self ? ` · ${status}` : ''}</span>
    </div>
  )
}

function AddToCall({ callId, exclude, onClose }: { callId: string; exclude: string[]; onClose: () => void }) {
  const { rt } = useSession()
  const [q, setQ] = useState('')
  const [people, setPeople] = useState<{ id: string; name: string; canContact: boolean; online: boolean }[]>([])
  useEffect(() => {
    const ctl = new AbortController()
    fetch(`/api/chat/directory?q=${encodeURIComponent(q)}`, { signal: ctl.signal }).then((r) => r.json()).then(setPeople).catch(() => {})
    return () => ctl.abort()
  }, [q])
  return (
    <div className="k-call-add">
      <div className="k-row-between"><strong>Add people</strong><button className="k-icon-btn" onClick={onClose} aria-label="Close">✕</button></div>
      <input autoFocus placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" />
      <ul className="k-list">
        {people.filter((p) => !exclude.includes(p.id) && p.canContact).slice(0, 8).map((p) => (
          <li key={p.id}><button className="k-person" onClick={() => { rt.send({ t: 'call.add', callId, to: [p.id] }); onClose() }}><Avatar name={p.name} size={28} online={p.online} /> {p.name}</button></li>
        ))}
      </ul>
    </div>
  )
}
