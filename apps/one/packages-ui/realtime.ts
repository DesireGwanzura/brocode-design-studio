type Handler = (msg: Record<string, unknown> & { t: string }) => void

/** Auto-reconnecting WebSocket client shared by chat, calls and live tracking. */
export class Realtime {
  private ws: WebSocket | null = null
  private handlers = new Map<string, Set<Handler>>()
  private topics = new Map<string, number>()
  private queue: string[] = []
  private retry = 0
  private closed = false
  private pinger: ReturnType<typeof setInterval> | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  online = new Set<string>()
  connected = false

  connect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    if (this.pinger) clearInterval(this.pinger)
    const previous = this.ws
    this.ws = null
    previous?.close()
    this.connected = false
    this.closed = false
    const proto = location.protocol === 'https:' ? 'wss' : 'ws'
    const ws = new WebSocket(`${proto}://${location.host}/ws`)
    this.ws = ws
    ws.onopen = () => {
      if (this.ws !== ws) return
      this.retry = 0
      this.connected = true
      for (const t of this.topics.keys()) ws.send(JSON.stringify({ t: 'sub', topic: t }))
      this.queue.splice(0).forEach((m) => ws.send(m))
      this.emit({ t: 'connection', connected: true })
      this.pinger = setInterval(() => this.send({ t: 'ping' }), 25_000)
    }
    ws.onmessage = (e) => {
      if (this.ws !== ws) return
      let msg: Record<string, unknown> & { t: string }
      try { msg = JSON.parse(e.data) } catch { return }
      if (msg.t === 'hello') this.online = new Set(msg.online as string[])
      if (msg.t === 'presence') msg.online ? this.online.add(msg.userId as string) : this.online.delete(msg.userId as string)
      this.emit(msg)
    }
    ws.onclose = (e) => {
      if (this.ws !== ws) return
      this.connected = false
      if (this.pinger) clearInterval(this.pinger)
      this.emit({ t: 'connection', connected: false })
      if (this.closed || e.code === 4401 || e.code === 4402) return
      const delay = Math.min(15_000, 500 * 2 ** this.retry++) + Math.random() * 300
      this.reconnectTimer = setTimeout(() => !this.closed && this.connect(), delay)
    }
  }
  close() {
    this.closed = true
    this.connected = false
    if (this.pinger) clearInterval(this.pinger)
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    this.queue = []
    this.online.clear()
    const ws = this.ws
    this.ws = null
    ws?.close()
  }
  send(msg: Record<string, unknown>) {
    const s = JSON.stringify(msg)
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(s)
    else if (msg.t !== 'ping') this.queue.push(s)
  }
  on(type: string, fn: Handler) {
    if (!this.handlers.has(type)) this.handlers.set(type, new Set())
    this.handlers.get(type)!.add(fn)
    return () => { this.handlers.get(type)?.delete(fn) }
  }
  subscribe(topic: string, fn: (data: unknown) => void) {
    const count = this.topics.get(topic) ?? 0
    this.topics.set(topic, count + 1)
    if (!count && this.connected) this.send({ t: 'sub', topic })
    const off = this.on('event', (m) => { if (m.topic === topic) fn(m.data) })
    let active = true
    return () => {
      if (!active) return
      active = false
      off()
      const remaining = (this.topics.get(topic) ?? 1) - 1
      if (remaining) this.topics.set(topic, remaining)
      else {
        this.topics.delete(topic)
        if (this.connected) this.send({ t: 'unsub', topic })
      }
    }
  }
  private emit(msg: Record<string, unknown> & { t: string }) {
    this.handlers.get(msg.t)?.forEach((h) => h(msg))
    this.handlers.get('*')?.forEach((h) => h(msg))
  }
}
