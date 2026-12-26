import { useEffect, useState } from 'react'
import { Badge, useToast } from '@kasi/ui'

interface DesignConfig {
  preset_name: string
  surface: string
  icon_pack: string
  logo_style: string
  element_skin: string
  button_style: string
  motion: string
  layout_combo: string
  finish: 'satin' | 'deep-matte'
  glow: 'on' | 'off'
  orbs: 'on' | 'off'
  idle_motion: boolean
  app_layouts: Record<string, string>
  apply_to_everyone: boolean
  client_rollout_enabled: boolean
  allowed_client_tiers: string[]
  allowed_client_packs: string[]
  allowed_client_presets: string[]
  allowed_client_orgs: string[]
  updated_at?: string
}

const DEFAULT_CFG: DesignConfig = {
  preset_name: 'Matte Velvet Glass ★',
  surface: 'velvet',
  icon_pack: '3d-outline-signature',
  logo_style: 'emblem-badge',
  element_skin: 'matte-float',
  button_style: 'matte-tactile',
  motion: 'spring',
  layout_combo: 'ecosystem-signature',
  finish: 'satin',
  glow: 'on',
  orbs: 'on',
  idle_motion: false,
  app_layouts: {
    studio: 'editorial-showcase',
    one: 'ops-rail-split',
    gaia: 'telemetry-cockpit',
    leadforge: 'kanban-wide',
    applyos: 'dual-pane-match',
    fxengine: 'quant-terminal',
  },
  apply_to_everyone: false,
  client_rollout_enabled: false,
  allowed_client_tiers: ['enterprise', 'internal'],
  allowed_client_packs: ['3d-outline-signature', '3d-outline', 'minimal', 'monoline-gold'],
  allowed_client_presets: ['Matte Velvet Glass ★', 'Deep Anodized Pro', 'Swiss Precision'],
  allowed_client_orgs: ['brocode-intellect'],
}

const SURFACES = [
  ['velvet', 'Matte Velvet ★'], ['anodized', 'Anodized Matte'], ['smoked', 'Smoked Slate'],
  ['carbon', 'Obsidian Carbon'], ['editorial', 'Editorial Lux'], ['swiss', 'Swiss Terminal'],
  ['bento', 'Frosted Bento'], ['cartoon', 'Cartoon Pop'], ['clay', 'Soft 3D Clay'],
  ['retro', 'Retro Arcade'], ['sketch', 'Sketchbook'],
] as const

const ICON_PACKS = [
  ['3d-outline-signature', '3D-Outline v2 ★'], ['live-emoji', 'Live Emojis 🛰️🚀'],
  ['glass-prism', 'Glass Prism'], ['monoline-gold', 'Monoline Gold'],
  ['3d-outline', '3D-Outline Pro'], ['cartoon', 'Cartoon Anim'],
  ['clay', 'Clay 3D Plush'], ['neon', 'Neon Duotone'],
  ['minimal', 'Minimal Line'], ['pixel', '8-Bit Pixel'],
] as const

const ELEMENTS = [
  ['matte-float', 'Soft Matte Floating ★'], ['comic-offset', 'Comic Hard-Offset'],
  ['clay-plush', 'Pillowy 3D Clay'], ['bento-wells', 'Bento Recessed Wells'],
  ['beveled-hw', 'Beveled Hardware'], ['pill-island', 'Floating Pill Islands'],
] as const

const MOTIONS = [
  ['spring', 'Smooth Spring ★'], ['bouncy', 'Cartoon Bounce'],
  ['float', 'Magnetic Float'], ['arcade', 'Snappy Arcade'], ['calm', 'Calm Minimal'],
] as const

const LAYOUT_OPTIONS = [
  ['ops-rail-split', 'Ops Rail Split (Left Nav + Wide Stage)'],
  ['telemetry-cockpit', 'Telemetry Cockpit (Long Right Rail)'],
  ['kanban-wide', 'Kanban Ultra-Wide (Horizontal Pipeline)'],
  ['dual-pane-match', 'Dual-Pane Match (Sticky Left Tuner)'],
  ['quant-terminal', 'Quant Terminal (Hero Chart + 12-Gate Rail)'],
  ['editorial-showcase', 'Editorial Showcase (Split Hero)'],
  ['command-rail', 'Command Side Rail'],
  ['focus-zen', 'Focus Zen (Centered Stage)'],
] as const

const APPS = [
  { id: 'one', name: 'ONE Workspace', accent: '#8B5CF6', url: 'https://brocode-one.pages.dev' },
  { id: 'gaia', name: 'GAIA Oversight', accent: '#10B981', url: 'https://brocode-gaia.pages.dev' },
  { id: 'leadforge', name: 'LeadForge CRM', accent: '#5B8CFF', url: 'https://leadforge-production-2d96e7e5.up.railway.app' },
  { id: 'applyos', name: 'ApplyOS + HCE', accent: '#38BDF8', url: 'https://brocode-applyos.pages.dev' },
  { id: 'fxengine', name: 'FX Engine', accent: '#F59E0B', url: 'https://brocode-fx-engine.pages.dev' },
]

const TIERS = ['starter', 'growth', 'enterprise', 'internal']

function applyLivePreview(cfg: DesignConfig) {
  const root = document.documentElement
  root.setAttribute('data-bc-surface', cfg.surface)
  root.setAttribute('data-bc-finish', cfg.finish)
  root.setAttribute('data-bc-glow', cfg.glow)
  root.setAttribute('data-bc-element', cfg.element_skin)
  root.setAttribute('data-bc-motion', cfg.motion)
  root.setAttribute('data-bc-icon', cfg.icon_pack)
}

export function DesignStudioPage() {
  const toast = useToast()
  const [cfg, setCfg] = useState<DesignConfig>(DEFAULT_CFG)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState('Zero AI Credits · Same-Origin Owner Control Plane')

  useEffect(() => {
    let alive = true
    fetch('/api/v1/design-studio/config', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive) return
        if (data?.config) {
          const merged = { ...DEFAULT_CFG, ...data.config }
          setCfg(merged)
          applyLivePreview(merged)
          setStatusMsg(`Synced from Supabase ecosystem-core (${new Date(merged.updated_at || Date.now()).toLocaleTimeString()})`)
        }
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const update = (patch: Partial<DesignConfig>) => {
    setCfg((prev) => {
      const next = { ...prev, ...patch }
      applyLivePreview(next)
      return next
    })
  }

  const toggleList = (key: 'allowed_client_tiers' | 'allowed_client_packs', val: string) => {
    setCfg((prev) => {
      const list = prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val]
      return { ...prev, [key]: list }
    })
  }

  const publish = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/v1/design-studio/config', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'kasi' },
        body: JSON.stringify(cfg),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data?.config) {
        setCfg((prev) => ({ ...prev, ...data.config }))
        applyLivePreview({ ...cfg, ...data.config })
      }
      const scope = cfg.apply_to_everyone
        ? 'Everyone Globally'
        : cfg.client_rollout_enabled
          ? `Owner + Tiers (${cfg.allowed_client_tiers.join(', ')})`
          : 'Owner Account Only'
      setStatusMsg(`Published LIVE (${scope}) at ${new Date().toLocaleTimeString()} · 0 AI Credits`)
      toast(`Published live to Ecosystem (${scope})!`)
    } catch (e) {
      setStatusMsg(`Publish failed: ${(e as Error).message}`)
      toast('Publish failed — ensure you are signed in as GAIA owner')
    } finally {
      setSaving(false)
    }
  }

  const scopeLabel = cfg.apply_to_everyone
    ? 'Global · Everyone'
    : cfg.client_rollout_enabled
      ? `Owner + Selected Tiers (${cfg.allowed_client_tiers.join(', ')})`
      : 'Owner Only (gwanzuradesire@gmail.com)'

  return (
    <div className="k-stack-lg">
      <div className="k-card k-stack">
        <div className="k-row-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="k-row" style={{ gap: 8, alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>BroCode Consolidated Design Studio</h2>
              <Badge tone="accent">{scopeLabel}</Badge>
              <Badge tone="ok">0 AI Credits</Badge>
            </div>
            <p className="k-muted" style={{ margin: '6px 0 0', fontSize: 13 }}>
              Native inside GAIA Owner Console. Every change previews immediately on GAIA and publishes directly to Supabase <code>ecosystem-core</code> for ONE, GAIA, ApplyOS, LeadForge &amp; FX Engine.
            </p>
          </div>
          <div className="k-row" style={{ gap: 8 }}>
            <button
              type="button"
              className="k-btn k-btn-ghost k-btn-sm"
              onClick={() => update({ finish: cfg.finish === 'deep-matte' ? 'satin' : 'deep-matte' })}
            >
              Finish: {cfg.finish === 'deep-matte' ? 'Deep Matte' : 'Satin Glass'}
            </button>
            <button
              type="button"
              className="k-btn k-btn-ghost k-btn-sm"
              onClick={() => update({ glow: cfg.glow === 'on' ? 'off' : 'on' })}
            >
              Ambient Glow: {cfg.glow.toUpperCase()}
            </button>
            <button type="button" className="k-btn k-btn-primary k-btn-sm" disabled={saving || loading} onClick={() => void publish()}>
              {saving ? 'Publishing…' : 'Publish Live to Ecosystem (0 Credits)'}
            </button>
          </div>
        </div>
        <div className="k-fine">{statusMsg}</div>
      </div>

      {/* 1. Surface World & Icon Pack */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <section className="k-card k-stack">
          <div className="k-row-between">
            <h3 style={{ margin: 0 }}>1. Surface World (11 Styles)</h3>
            <Badge>{cfg.surface}</Badge>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SURFACES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={cfg.surface === id ? 'k-btn k-btn-primary k-btn-sm' : 'k-btn k-btn-ghost k-btn-sm'}
                onClick={() => update({ surface: id, preset_name: label })}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="k-card k-stack">
          <div className="k-row-between">
            <h3 style={{ margin: 0 }}>2. Icon Pack (10 Packs incl. Live Emojis)</h3>
            <Badge>{cfg.icon_pack}</Badge>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {ICON_PACKS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={cfg.icon_pack === id ? 'k-btn k-btn-primary k-btn-sm' : 'k-btn k-btn-ghost k-btn-sm'}
                onClick={() => update({ icon_pack: id })}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* 2. Element Skin & Motion */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <section className="k-card k-stack">
          <div className="k-row-between">
            <h3 style={{ margin: 0 }}>3. Element &amp; Card Look (6)</h3>
            <Badge>{cfg.element_skin}</Badge>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {ELEMENTS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={cfg.element_skin === id ? 'k-btn k-btn-primary k-btn-sm' : 'k-btn k-btn-ghost k-btn-sm'}
                onClick={() => update({ element_skin: id })}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="k-card k-stack">
          <div className="k-row-between">
            <h3 style={{ margin: 0 }}>4. Animation Engine (5)</h3>
            <Badge>{cfg.motion}</Badge>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {MOTIONS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={cfg.motion === id ? 'k-btn k-btn-primary k-btn-sm' : 'k-btn k-btn-ghost k-btn-sm'}
                onClick={() => update({ motion: id })}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Owner Rollout Controls */}
      <section className="k-card k-stack">
        <div className="k-row-between">
          <h3 style={{ margin: 0 }}>5. Owner Rollout &amp; Client Tier Governance</h3>
          <Badge tone={cfg.apply_to_everyone ? 'warn' : 'ok'}>{scopeLabel}</Badge>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          <label className="k-row-between" style={{ padding: 12, borderRadius: 12, background: 'rgba(11,13,19,0.72)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}>
            <div>
              <strong>Toggle 1: Impact Everyone Globally</strong>
              <div className="k-fine">When OFF, only your owner account receives Studio changes.</div>
            </div>
            <input type="checkbox" checked={cfg.apply_to_everyone} onChange={(e) => update({ apply_to_everyone: e.target.checked })} />
          </label>
          <label className="k-row-between" style={{ padding: 12, borderRadius: 12, background: 'rgba(11,13,19,0.72)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}>
            <div>
              <strong>Toggle 2: Selective Client &amp; Tier Access</strong>
              <div className="k-fine">Grant only selected tiers &amp; packs below to approved client orgs.</div>
            </div>
            <input type="checkbox" checked={cfg.client_rollout_enabled} onChange={(e) => update({ client_rollout_enabled: e.target.checked })} />
          </label>
        </div>

        {cfg.client_rollout_enabled && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            <div className="k-stack" style={{ gap: 8 }}>
              <strong style={{ fontSize: 12 }}>Allowed Tiers</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {TIERS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={cfg.allowed_client_tiers.includes(t) ? 'k-btn k-btn-primary k-btn-sm' : 'k-btn k-btn-ghost k-btn-sm'}
                    onClick={() => toggleList('allowed_client_tiers', t)}
                  >
                    {cfg.allowed_client_tiers.includes(t) ? '✓ ' : ''}{t}
                  </button>
                ))}
              </div>
              <label style={{ fontSize: 12 }}>
                Allowed Client Org Slugs (comma-separated, or <code>*</code>)
                <input
                  className="k-input"
                  style={{ width: '100%', marginTop: 4 }}
                  value={cfg.allowed_client_orgs.join(', ')}
                  onChange={(e) => update({ allowed_client_orgs: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                />
              </label>
            </div>
            <div className="k-stack" style={{ gap: 8 }}>
              <strong style={{ fontSize: 12 }}>Allowed Client Icon Packs</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {ICON_PACKS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={cfg.allowed_client_packs.includes(id) ? 'k-btn k-btn-primary k-btn-sm' : 'k-btn k-btn-ghost k-btn-sm'}
                    onClick={() => toggleList('allowed_client_packs', id)}
                  >
                    {cfg.allowed_client_packs.includes(id) ? '✓ ' : ''}{label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4. Per-App Distinct Layouts & Live App Links */}
      <section className="k-card k-stack">
        <h3 style={{ margin: 0 }}>6. Per-App Distinct Layouts &amp; Connected Apps</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
          {APPS.map((a) => (
            <div key={a.id} style={{ padding: 12, borderRadius: 14, background: 'rgba(11,13,19,0.72)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="k-row-between">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 99, background: a.accent, display: 'inline-block' }} />
                  {a.name}
                </span>
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="k-fine" style={{ color: a.accent }}>Open ↗</a>
              </div>
              <select
                className="k-input"
                value={cfg.app_layouts[a.id] || 'ops-rail-split'}
                onChange={(e) => update({ app_layouts: { ...cfg.app_layouts, [a.id]: e.target.value } })}
              >
                {LAYOUT_OPTIONS.map(([lid, llabel]) => (
                  <option key={lid} value={lid}>{llabel}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
