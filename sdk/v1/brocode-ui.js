/* ============================================================================
   BroCode Intellect — Unified Ecosystem Style & <bc-icon> Runtime SDK v2.1.0
   42 Bespoke 32x32 Icons · 10 Icon Packs (incl. Interactive Live Emojis) ·
   5 Logo Styles · 11 Surfaces · 6 Skins · 6 Buttons · 5 Motions · Per-App Layouts
   Zero AI Credits — 100% Deterministic Client + GAIA/Supabase Control Plane
   ============================================================================ */
(function (global) {
  'use strict';

  const STUDIO_ORIGIN = 'https://brocode-design-studio.pages.dev';
  const DEFAULT_RESOLVE_URL = 'https://brocode-gaia.pages.dev/api/v1/design-studio/resolve';

  const APP_PALETTES = {
    studio:    { id: 'studio',    name: 'BroCode Studio', sub: 'Website & ZAR Scope', layer: 'Brand & Portal',        domain: 'brocode-design-studio.pages.dev',            stack: 'Cloudflare Pages', accent: '#C5A059', accent2: '#E6C987', glow: 'rgba(197,160,89,0.34)', nav: ['Home', 'Solutions', 'Work', 'Pricing', 'Company'], headline: 'We Architect & Ship Production Software & AI', subline: 'Principal-led engineering studio in Centurion, SA · 100% IP Ownership.' },
    one:       { id: 'one',       name: 'ONE Workspace',  sub: 'Ops, Drive & Guests', layer: 'Layer 3 · Execution',   domain: 'brocode-one.pages.dev',                      stack: 'CF + Railway',     accent: '#C5A059', accent2: '#E6C987', glow: 'rgba(197,160,89,0.34)', nav: ['Overview', 'Partitions', 'Drive Docs', 'Guest Portals', 'Insights'], headline: 'Central Tenant Operations & Drive Sync', subline: 'BUS-001 workspace, tokenized Guest Portals & Flow Integrity Ledger.' },
    gaia:      { id: 'gaia',      name: 'GAIA Oversight', sub: 'Advisory & L2 Gates', layer: 'Layer 2 · Intelligence',domain: 'brocode-gaia.pages.dev',                     stack: 'CF + Railway',     accent: '#10B981', accent2: '#6EE7B7', glow: 'rgba(16,185,129,0.32)', nav: ['Overview', 'Journeys', 'Policies', 'Webhooks', 'Audit'], headline: 'Operational Intelligence & Policy Oversight', subline: 'Live Business OS reads, 6-Property Hard-Gates & 10-Min Keep-Warm.' },
    leadforge: { id: 'leadforge', name: 'LeadForge CRM',  sub: 'Pipeline & Outbox',   layer: 'Layer 4 · Revenue',     domain: 'leadforge-production-2d96e7e5.up.railway.app',stack: 'Spring Boot',      accent: '#5B8CFF', accent2: '#93C5FD', glow: 'rgba(91,140,255,0.34)', nav: ['Pipeline', 'Leads', 'Outbox', 'Drafts', 'Analytics'], headline: 'Revenue Pipeline & 6-Stage Kanban', subline: 'Transactional outbox sync to ONE & AI-assisted outreach drafting.' },
    applyos:   { id: 'applyos',   name: 'ApplyOS + HCE',  sub: 'Talent & 5 Weights',  layer: 'Layer 4 · Matching',    domain: 'brocode-applyos.pages.dev',                  stack: 'CF + Java HCE',    accent: '#38BDF8', accent2: '#BAE6FD', glow: 'rgba(56,189,248,0.34)', nav: ['Matches', 'Vacancies', '5 Weights', 'CV Vault', 'Recruiter'], headline: 'Deterministic + LLM Talent Matching', subline: 'Java HCE engine with 5 transparent priority weights & 0 B server PDFs.' },
    fxengine:  { id: 'fxengine',  name: 'FX Engine',      sub: 'Quant & 12-Gate Lock',layer: 'Layer 4 · Research',    domain: 'brocode-fx-engine.pages.dev',                stack: 'CF + FastAPI',     accent: '#F59E0B', accent2: '#FDE68A', glow: 'rgba(245,158,11,0.34)', nav: ['Terminal', 'Monte Carlo', '12-Gate Lock', 'Risk', 'Telemetry'], headline: 'Multi-Asset Quant Research Terminal', subline: 'OHLCV analytics, Monte Carlo envelopes & 12-Gate institutional safety lock.' }
  };

  const LAYOUT_COMBOS = {
    'ecosystem-signature': {
      name: 'Ecosystem Signature ★',
      desc: 'Each app uses its workload-optimized geometry (long side rails for GAIA & FX, wide board for LeadForge, split workspace for ONE)',
      apps: { studio: 'editorial-showcase', one: 'ops-rail-split', gaia: 'telemetry-cockpit', leadforge: 'kanban-wide', applyos: 'dual-pane-match', fxengine: 'quant-terminal' }
    },
    'executive-bento': {
      name: 'Executive Bento',
      desc: 'Asymmetric modular bento cards with app-specific hero focal panels',
      apps: { studio: 'editorial-showcase', one: 'ops-rail-split', gaia: 'telemetry-cockpit', leadforge: 'kanban-wide', applyos: 'dual-pane-match', fxengine: 'quant-terminal' }
    },
    'command-rail': {
      name: 'Command Side Rail',
      desc: 'Tall pinned telemetry / filter rail on every app with a clean main stage',
      apps: { studio: 'command-rail', one: 'command-rail', gaia: 'telemetry-cockpit', leadforge: 'command-rail', applyos: 'dual-pane-match', fxengine: 'quant-terminal' }
    },
    'focus-zen': {
      name: 'Focus Editorial Zen',
      desc: 'Spacious centered reading & decision stage while preserving FX/GAIA monitors',
      apps: { studio: 'focus-zen', one: 'focus-zen', gaia: 'telemetry-cockpit', leadforge: 'kanban-wide', applyos: 'focus-zen', fxengine: 'quant-terminal' }
    },
    'dense-warroom': {
      name: 'Dense Ops War-Room',
      desc: 'Compact telemetry density across all 6 apps for executive monitoring',
      apps: { studio: 'editorial-showcase', one: 'telemetry-cockpit', gaia: 'telemetry-cockpit', leadforge: 'kanban-wide', applyos: 'dual-pane-match', fxengine: 'quant-terminal' }
    }
  };

  const DEFAULT_ECOSYSTEM_STYLE = {
    preset_name: 'Original Matte Velvet ★',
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
    app_layouts: Object.assign({}, LAYOUT_COMBOS['ecosystem-signature'].apps)
  };

  /* 42 Interactive Live Emojis — rich domain objects (NOT just faces!) + bespoke hover physics + click burst sparks */
  const LIVE_EMOJI_MAP = {
    brandCube:   { glyph: '💠', fx: 'gleam',  sparks: ['✨','💎','⚡'] },
    studio:      { glyph: '💎', fx: 'gleam',  sparks: ['✨','💠','🌟'] },
    one:         { glyph: '🗂️', fx: 'bounce', sparks: ['📄','✅','✨'] },
    gaia:        { glyph: '🛰️', fx: 'spin',   sparks: ['📡','🟢','✨'] },
    leadforge:   { glyph: '⚡', fx: 'zap',    sparks: ['🔥','⚡','🎯'] },
    applyos:     { glyph: '💼', fx: 'bounce', sparks: ['📄','🎯','✨'] },
    fxengine:    { glyph: '📈', fx: 'pulse',  sparks: ['📊','🪙','✨'] },
    tokens:      { glyph: '🎨', fx: 'spin',   sparks: ['✨','💎','🎨'] },

    home:        { glyph: '🏛️', fx: 'bounce', sparks: ['✨','💠','🔑'] },
    compass:     { glyph: '🧭', fx: 'spin',   sparks: ['🗺️','✨','🎯'] },
    layers:      { glyph: '🧱', fx: 'bounce', sparks: ['✨','🧩','💠'] },
    grid:        { glyph: '🧩', fx: 'bounce', sparks: ['✨','💠','⚡'] },
    search:      { glyph: '🔍', fx: 'pulse',  sparks: ['✨','💡','🎯'] },
    settings:    { glyph: '⚙️', fx: 'spin',   sparks: ['🔧','✨','⚡'] },
    bell:        { glyph: '🔔', fx: 'ring',   sparks: ['✨','📣','⚡'] },
    sliders:     { glyph: '🎛️', fx: 'pulse',  sparks: ['⚡','✨','🎯'] },

    kanban:      { glyph: '📋', fx: 'bounce', sparks: ['✅','📌','✨'] },
    briefcase:   { glyph: '💼', fx: 'bounce', sparks: ['🤝','🪙','✨'] },
    users:       { glyph: '🤝', fx: 'pulse',  sparks: ['✨','🌟','💼'] },
    mail:        { glyph: '📨', fx: 'launch', sparks: ['✉️','✨','⚡'] },
    calendar:    { glyph: '🗓️', fx: 'flip',   sparks: ['⏰','✅','✨'] },
    inbox:       { glyph: '📥', fx: 'bounce', sparks: ['📨','✅','✨'] },
    megaphone:   { glyph: '📣', fx: 'ring',   sparks: ['⚡','✨','🔥'] },

    orb:         { glyph: '🔮', fx: 'gleam',  sparks: ['✨','💠','🌟'] },
    spark:       { glyph: '✨', fx: 'zap',    sparks: ['🌟','⚡','💫'] },
    cpu:         { glyph: '🧠', fx: 'pulse',  sparks: ['⚡','💡','✨'] },
    terminal:    { glyph: '💻', fx: 'pulse',  sparks: ['⚡','✨','🧬'] },
    code:        { glyph: '🧬', fx: 'spin',   sparks: ['✨','⚡','💠'] },
    webhook:     { glyph: '🔗', fx: 'zap',    sparks: ['⚡','📡','✨'] },
    database:    { glyph: '🗄️', fx: 'bounce', sparks: ['🔐','✨','⚡'] },
    cloud:       { glyph: '☁️', fx: 'launch', sparks: ['⚡','✨','🛰️'] },

    chart:       { glyph: '📊', fx: 'pulse',  sparks: ['📈','🪙','✨'] },
    candlestick: { glyph: '🕯️', fx: 'gleam',  sparks: ['📈','✨','⚡'] },
    coin:        { glyph: '🪙', fx: 'flip',   sparks: ['✨','💎','📈'] },
    wallet:      { glyph: '🏦', fx: 'gleam',  sparks: ['🪙','🔐','✨'] },
    target:      { glyph: '🎯', fx: 'pulse',  sparks: ['✨','⚡','🏆'] },

    shield:      { glyph: '🛡️', fx: 'gleam',  sparks: ['✨','🔐','✅'] },
    lock:        { glyph: '🔐', fx: 'ring',   sparks: ['🛡️','🗝️','✨'] },
    key:         { glyph: '🗝️', fx: 'flip',   sparks: ['✨','🔐','💠'] },
    folder:      { glyph: '📂', fx: 'bounce', sparks: ['📄','✨','🗂️'] },
    rocket:      { glyph: '🚀', fx: 'launch', sparks: ['🔥','✨','⚡'] },
    bolt:        { glyph: '⚡', fx: 'zap',    sparks: ['✨','🔥','💫'] }
  };

  const ICON_CATALOG = [
    { id: 'brandCube',   label: 'BroCode Emblem', cat: 'Brand & Apps' },
    { id: 'studio',      label: 'BroCode Studio', cat: 'Brand & Apps' },
    { id: 'one',         label: 'ONE Stack',      cat: 'Brand & Apps' },
    { id: 'gaia',        label: 'GAIA Orb',       cat: 'Brand & Apps' },
    { id: 'leadforge',   label: 'LeadForge Bolt', cat: 'Brand & Apps' },
    { id: 'applyos',     label: 'ApplyOS Radar',  cat: 'Brand & Apps' },
    { id: 'fxengine',    label: 'FX Chart Frame', cat: 'Brand & Apps' },
    { id: 'tokens',      label: 'UI Tokens Orb',  cat: 'Brand & Apps' },
    { id: 'home',        label: 'Command Home',   cat: 'Navigation & Core' },
    { id: 'compass',     label: 'Explore Route',  cat: 'Navigation & Core' },
    { id: 'layers',      label: 'Stack Layers',   cat: 'Navigation & Core' },
    { id: 'grid',        label: 'Bento Matrix',   cat: 'Navigation & Core' },
    { id: 'search',      label: 'Global Search',  cat: 'Navigation & Core' },
    { id: 'settings',    label: 'System Gear',    cat: 'Navigation & Core' },
    { id: 'bell',        label: 'Smart Alerts',   cat: 'Navigation & Core' },
    { id: 'sliders',     label: 'Priority Weights',cat: 'Navigation & Core' },
    { id: 'kanban',      label: 'Kanban Board',   cat: 'Operations & CRM' },
    { id: 'briefcase',   label: 'Client Deals',   cat: 'Operations & CRM' },
    { id: 'users',       label: 'Tenants & Team', cat: 'Operations & CRM' },
    { id: 'mail',        label: 'Outbox Mail',    cat: 'Operations & CRM' },
    { id: 'calendar',    label: 'Sprints & Dates',cat: 'Operations & CRM' },
    { id: 'inbox',       label: 'Inbound Queue',  cat: 'Operations & CRM' },
    { id: 'megaphone',   label: 'Campaigns',      cat: 'Operations & CRM' },
    { id: 'orb',         label: 'AI Core Orb',    cat: 'AI & Developer' },
    { id: 'spark',       label: 'AI Co-Pilot',    cat: 'AI & Developer' },
    { id: 'cpu',         label: 'Compute Engine', cat: 'AI & Developer' },
    { id: 'terminal',    label: 'Console CLI',    cat: 'AI & Developer' },
    { id: 'code',        label: 'SDK & Code',     cat: 'AI & Developer' },
    { id: 'webhook',     label: 'HMAC Webhook',   cat: 'AI & Developer' },
    { id: 'database',    label: 'Supabase RLS',   cat: 'AI & Developer' },
    { id: 'cloud',       label: 'Cloud Deploy',   cat: 'AI & Developer' },
    { id: 'chart',       label: 'Trend Analytics',cat: 'Finance & Quant' },
    { id: 'candlestick', label: 'OHLCV Candles',  cat: 'Finance & Quant' },
    { id: 'coin',        label: 'ZAR Billing',    cat: 'Finance & Quant' },
    { id: 'wallet',      label: 'Treasury Vault', cat: 'Finance & Quant' },
    { id: 'target',      label: 'HCE Matching',   cat: 'Finance & Quant' },
    { id: 'shield',      label: 'RLS Shield',     cat: 'Governance & Actions' },
    { id: 'lock',        label: '12-Gate Lock',   cat: 'Governance & Actions' },
    { id: 'key',         label: 'WorkOS JWKS',    cat: 'Governance & Actions' },
    { id: 'folder',      label: 'Drive Vault',    cat: 'Governance & Actions' },
    { id: 'rocket',      label: 'Launch Deploy',  cat: 'Governance & Actions' },
    { id: 'bolt',        label: 'Fast Action',    cat: 'Governance & Actions' }
  ];

  const SHAPES_32 = {
    brandCube:   { back: '<path d="M16 3.3L27 9.6V22.4L16 28.7L5 22.4V9.6Z"/>', front: '<path d="M12.2 10.6Q7.8 12.2 5 16Q7.8 19.8 12.2 21.4M19.8 10.6Q24.2 12.2 27 16Q24.2 19.8 19.8 21.4M17.9 11.05A5.3 5.3 0 0 0 12.5 20.05M14.1 20.95A5.3 5.3 0 0 0 19.5 11.95M20.3 8.5L17.2 13.9M14.8 18.1L11.7 23.5"/><circle cx="16" cy="16" r="1.45"/>' },
    studio:      { back: '<path d="M16 3.3L27 9.6V22.4L16 28.7L5 22.4V9.6Z"/>', front: '<path d="M12.2 10.6Q7.8 12.2 5 16Q7.8 19.8 12.2 21.4M19.8 10.6Q24.2 12.2 27 16Q24.2 19.8 19.8 21.4M17.9 11.05A5.3 5.3 0 0 0 12.5 20.05M14.1 20.95A5.3 5.3 0 0 0 19.5 11.95M20.3 8.5L17.2 13.9M14.8 18.1L11.7 23.5"/><circle cx="16" cy="16" r="1.45"/>' },
    one:         { back: '<path d="M16 5L27 11L16 17L5 11L16 5Z"/>', front: '<path d="M5 16.5L16 22.5L27 16.5M5 21.5L16 27.5L27 21.5"/>' },
    gaia:        { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<ellipse cx="16" cy="16" rx="10.5" ry="4.5"/><circle cx="16" cy="16" r="2.7"/>' },
    leadforge:   { back: '<path d="M17.5 4L7.5 17.5H15.5L14 28L24.5 14.5H16.5L17.5 4Z"/>', front: '<path d="M16 10.5L12 16H17L15.8 21.5"/>' },
    applyos:     { back: '<rect x="4.5" y="9.5" width="23" height="17" rx="4"/>', front: '<path d="M11.5 9.5V7C11.5 5.6 12.6 4.5 14 4.5H18C19.4 4.5 20.5 5.6 20.5 7V9.5M4.5 16.5H27.5"/>' },
    fxengine:    { back: '<rect x="4.5" y="6.5" width="23" height="19" rx="5.5"/>', front: '<path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5"/><circle cx="22.5" cy="11.5" r="1.8"/>' },
    tokens:      { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<circle cx="12.5" cy="13" r="1.8"/><circle cx="19.5" cy="12.5" r="1.8"/><circle cx="19" cy="19.5" r="1.8"/><circle cx="12.5" cy="19.5" r="1.6"/>' },
    home:        { back: '<path d="M5.5 14.5L16 5.5L26.5 14.5V25.5C26.5 26.3 25.8 27 25 27H7C6.2 27 5.5 26.3 5.5 25.5V14.5Z"/>', front: '<path d="M12.5 27V19.5H19.5V27"/>' },
    compass:     { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<polygon points="20.5,11.5 17.8,17.8 11.5,20.5 14.2,14.2"/>' },
    layers:      { back: '<path d="M16 5L27 11L16 17L5 11L16 5Z"/>', front: '<path d="M5 16.5L16 22.5L27 16.5M5 21.5L16 27.5L27 21.5"/>' },
    grid:        { back: '<rect x="5" y="5" width="9.5" height="9.5" rx="2.5"/><rect x="17.5" y="5" width="9.5" height="9.5" rx="2.5"/><rect x="5" y="17.5" width="9.5" height="9.5" rx="2.5"/><rect x="17.5" y="17.5" width="9.5" height="9.5" rx="2.5"/>', front: '' },
    search:      { back: '<circle cx="14.5" cy="14.5" r="8.5"/>', front: '<path d="M21 21L26.5 26.5"/><circle cx="12" cy="12" r="1.6"/>' },
    settings:    { back: '<circle cx="16" cy="16" r="9.5"/>', front: '<circle cx="16" cy="16" r="3.6"/><path d="M16 4V6.5M16 25.5V28M4 16H6.5M25.5 16H28"/>' },
    bell:        { back: '<path d="M24 19.5V13.5C24 9 20.4 5.5 16 5.5C11.6 5.5 8 9 8 13.5V19.5L5.5 22.5H26.5L24 19.5Z"/>', front: '<path d="M13 23.5C13.5 25.5 14.7 26.8 16 26.8C17.3 26.8 18.5 25.5 19 23.5"/>' },
    sliders:     { back: '<rect x="5" y="6" width="22" height="20" rx="4.5"/>', front: '<path d="M9.5 11.5H22.5M9.5 16H22.5M9.5 20.5H22.5"/><circle cx="13.5" cy="11.5" r="1.7"/><circle cx="19" cy="16" r="1.7"/><circle cx="12.5" cy="20.5" r="1.7"/>' },
    kanban:      { back: '<rect x="4.5" y="5.5" width="6.5" height="21" rx="2.5"/><rect x="12.75" y="5.5" width="6.5" height="15" rx="2.5"/><rect x="21" y="5.5" width="6.5" height="18" rx="2.5"/>', front: '' },
    briefcase:   { back: '<rect x="4.5" y="9.5" width="23" height="17" rx="4"/>', front: '<path d="M11.5 9.5V7C11.5 5.6 12.6 4.5 14 4.5H18C19.4 4.5 20.5 5.6 20.5 7V9.5M4.5 16.5H27.5"/>' },
    users:       { back: '<circle cx="13" cy="11.5" r="4.5"/><path d="M5.5 25.5C5.5 21 8.8 18.5 13 18.5C17.2 18.5 20.5 21 20.5 25.5"/>', front: '<circle cx="21.5" cy="12.5" r="3.2"/><path d="M21.5 18.5C24.5 18.8 26.8 21 26.8 24.5"/>' },
    mail:        { back: '<rect x="4.5" y="7" width="23" height="18" rx="4"/>', front: '<path d="M6.5 9.5L16 17L25.5 9.5"/>' },
    calendar:    { back: '<rect x="5" y="7" width="22" height="20" rx="4"/>', front: '<path d="M11 4.5V9M21 4.5V9M5 13H27"/><circle cx="12" cy="18.5" r="1.5"/><circle cx="16" cy="18.5" r="1.5"/><circle cx="20" cy="18.5" r="1.5"/>' },
    inbox:       { back: '<path d="M6.5 6.5H25.5L27.5 18V24C27.5 25.4 26.4 26.5 25 26.5H7C5.6 26.5 4.5 25.4 4.5 24V18L6.5 6.5Z"/>', front: '<path d="M4.5 18H11.5L13.5 21H18.5L20.5 18H27.5"/>' },
    megaphone:   { back: '<path d="M6 13.5L24.5 6.5V22.5L6 16.5V13.5Z"/>', front: '<path d="M10.5 18L12.5 25.5H16L14.5 19.2"/>' },
    orb:         { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<ellipse cx="16" cy="16" rx="10.5" ry="4.5"/><circle cx="16" cy="16" r="2.6"/>' },
    spark:       { back: '<path d="M16 3.5L19.5 12.5L28.5 16L19.5 19.5L16 28.5L12.5 19.5L3.5 16L12.5 12.5L16 3.5Z"/>', front: '<circle cx="16" cy="16" r="2.6"/>' },
    cpu:         { back: '<rect x="8" y="8" width="16" height="16" rx="3.5"/>', front: '<rect x="12" y="12" width="8" height="8" rx="1.5"/><path d="M12 4.5V8M20 4.5V8M12 24V27.5M20 24V27.5M4.5 12H8M4.5 20H8M24 12H27.5M24 20H27.5"/>' },
    terminal:    { back: '<rect x="4.5" y="6" width="23" height="20" rx="4.5"/>', front: '<path d="M9.5 13L13.5 16L9.5 19M16 19H22"/>' },
    code:        { back: '<rect x="4.5" y="6" width="23" height="20" rx="4.5"/>', front: '<path d="M12 12.5L8.5 16L12 19.5M20 12.5L23.5 16L20 19.5M17.2 11.5L14.8 20.5"/>' },
    webhook:     { back: '<circle cx="16" cy="9.5" r="4"/><circle cx="9.5" cy="21.5" r="4"/><circle cx="22.5" cy="21.5" r="4"/>', front: '<path d="M14 13L11.5 18M18 13L20.5 18M13.5 21.5H18.5"/>' },
    database:    { back: '<ellipse cx="16" cy="8.5" rx="9.5" ry="3.8"/><path d="M6.5 8.5V23.5C6.5 25.6 10.8 27.3 16 27.3C21.2 27.3 25.5 25.6 25.5 23.5V8.5"/>', front: '<path d="M6.5 16C6.5 18.1 10.8 19.8 16 19.8C21.2 19.8 25.5 18.1 25.5 16"/>' },
    cloud:       { back: '<path d="M9.5 24.5H23C25.8 24.5 28 22.3 28 19.5C28 16.9 26 14.8 23.5 14.5C22.8 10.2 19.1 7 14.6 7C10.2 7 6.5 10.3 6 14.7C4.8 15.6 4 17.1 4 18.8C4 22 6.5 24.5 9.5 24.5Z"/>', front: '<path d="M16 13.5V21M12.8 16.5L16 13.2L19.2 16.5"/>' },
    chart:       { back: '<rect x="4.5" y="6.5" width="23" height="19" rx="5.5"/>', front: '<path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5"/><circle cx="22.5" cy="11.5" r="1.8"/>' },
    candlestick: { back: '<rect x="7" y="11" width="4.5" height="10" rx="1.5"/><rect x="13.75" y="8" width="4.5" height="12" rx="1.5"/><rect x="20.5" y="13" width="4.5" height="9" rx="1.5"/>', front: '<path d="M9.25 6V11M9.25 21V26M16 5V8M16 20V25M22.75 8V13M22.75 22V26"/>' },
    coin:        { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<path d="M16 10.5V21.5M19 13C19 11.8 17.7 11 16 11C14.3 11 13 11.8 13 13C13 14.3 14.3 15 16 15.5C17.7 16 19 16.8 19 18.2C19 19.6 17.7 20.5 16 20.5C14.3 20.5 13 19.6 13 18.2"/>' },
    wallet:      { back: '<rect x="4.5" y="7.5" width="23" height="17.5" rx="4.5"/>', front: '<path d="M20 14H27.5V19H20C18.6 19 17.5 17.9 17.5 16.5C17.5 15.1 18.6 14 20 14Z"/><circle cx="21" cy="16.5" r="1.3"/>' },
    target:      { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<circle cx="16" cy="16" r="5.5" stroke-dasharray="2.5 2.5"/><path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5"/>' },
    shield:      { back: '<path d="M16 4L26 8V15.5C26 21.8 21.8 26.2 16 28C10.2 26.2 6 21.8 6 15.5V8L16 4Z"/>', front: '<path d="M12.5 16L15 18.5L20 13.5"/>' },
    lock:        { back: '<rect x="6.5" y="14" width="19" height="13" rx="4"/>', front: '<path d="M11 14V10.5C11 7.7 13.2 5.5 16 5.5C18.8 5.5 21 7.7 21 10.5V14"/><circle cx="16" cy="20.5" r="1.8"/>' },
    key:         { back: '<circle cx="11.5" cy="16" r="5.8"/>', front: '<path d="M17.3 16H27V20M23 16V19.2"/><circle cx="11.5" cy="16" r="1.8"/>' },
    folder:      { back: '<path d="M4.5 9.5C4.5 7.8 5.8 6.5 7.5 6.5H13L15.5 9.5H24.5C26.2 9.5 27.5 10.8 27.5 12.5V22.5C27.5 24.2 26.2 25.5 24.5 25.5H7.5C5.8 25.5 4.5 24.2 4.5 22.5V9.5Z"/>', front: '<path d="M9 15.5H23"/>' },
    rocket:      { back: '<path d="M16 4C21.5 6.8 23.8 12.2 23.8 18.5L19.2 23H12.8L8.2 18.5C8.2 12.2 10.5 6.8 16 4Z"/>', front: '<circle cx="16" cy="13.5" r="2.8"/><path d="M8.2 18.5L5 23H10.2M23.8 18.5L27 23H21.8M14 23L16 27.5L18 23"/>' },
    bolt:        { back: '<path d="M17.5 4L7.5 17.5H15.5L14 28L24.5 14.5H16.5L17.5 4Z"/>', front: '' }
  };

  function spawnEmojiParticles(el, iconName) {
    if (!el || !el.getBoundingClientRect) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const meta = LIVE_EMOJI_MAP[iconName] || { sparks: ['✨', '⚡', '💠'] };
    for (let i = 0; i < 6; i++) {
      const p = document.createElement('span');
      p.className = 'bc-particle';
      p.textContent = meta.sparks[i % meta.sparks.length];
      const angle = (Math.PI * 2 * i) / 6 + (Math.random() * 0.4 - 0.2);
      const dist = 26 + Math.random() * 20;
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.setProperty('--px', Math.round(Math.cos(angle) * dist) + 'px');
      p.style.setProperty('--py', Math.round(Math.sin(angle) * dist - 10) + 'px');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }
  }

  function buildSignature3dSvg(name, c1, c2, size) {
    const gid = 'gsig_' + name + '_' + Math.random().toString(36).slice(2, 6);
    const s = SHAPES_32[name] || SHAPES_32.layers;
    if (name === 'brandCube' || name === 'studio') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<defs><linearGradient id="' + gid + '" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="' + c2 + '" stop-opacity="0.48"/>' +
        '<stop offset="100%" stop-color="' + c1 + '" stop-opacity="0.12"/></linearGradient></defs>' +
        '<path d="M16 3.3L27 9.6V22.4L16 28.7L5 22.4V9.6Z" fill="url(#' + gid + ')"/>' +
        '<path d="M5 14.1V9.6L16 3.3L27 9.6V14.1M5 17.9V22.4L16 28.7L27 22.4V17.9" stroke="' + c2 + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M12.2 10.6Q7.8 12.2 5 16Q7.8 19.8 12.2 21.4M19.8 10.6Q24.2 12.2 27 16Q24.2 19.8 19.8 21.4" stroke="#FAF6E8" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.92"/>' +
        '<path d="M17.9 11.05A5.3 5.3 0 0 0 12.5 20.05M14.1 20.95A5.3 5.3 0 0 0 19.5 11.95" stroke="' + c2 + '" stroke-width="1.55" stroke-linecap="round"/>' +
        '<path d="M20.3 8.5L17.2 13.9M14.8 18.1L11.7 23.5" stroke="#FAF6E8" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.95"/>' +
        '<circle cx="16" cy="16" r="1.5" fill="#FAF6E8"/></svg>';
    }
    if (name === 'tokens') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<circle cx="16" cy="16" r="10.5" fill="' + c1 + '" fill-opacity="0.18" stroke="' + c2 + '" stroke-width="1.75"/>' +
        '<circle cx="12.5" cy="13" r="2" fill="#F6E2AE"/><circle cx="19.5" cy="12.5" r="2" fill="#38BDF8"/>' +
        '<circle cx="19" cy="19.5" r="2" fill="#10B981"/><circle cx="12.5" cy="19.5" r="1.8" fill="#8B5CF6"/></svg>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
      '<defs><linearGradient id="' + gid + '" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="' + c2 + '" stop-opacity="0.50"/><stop offset="100%" stop-color="' + c1 + '" stop-opacity="0.12"/></linearGradient></defs>' +
      '<g fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
      '<g fill="none" stroke="#FAF6E8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.9">' + s.front + '</g></svg>';
  }

  function buildIconSvg(name, pack, size, c1, c2) {
    if (pack === 'live-emoji') {
      const meta = LIVE_EMOJI_MAP[name] || { glyph: '💠', fx: 'pulse' };
      const px = Math.round(size * 0.96);
      return '<span class="bc-emoji-glyph" data-fx="' + meta.fx + '" style="font-size:' + px + 'px;">' + meta.glyph + '</span>';
    }
    const accent = c1 || 'var(--bc-accent)';
    const accent2 = c2 || 'var(--bc-accent-2)';
    if (pack === '3d-outline-signature') return buildSignature3dSvg(name, accent, accent2, size);
    const uid = name + '_' + pack + '_' + Math.random().toString(36).slice(2, 6);
    const s = SHAPES_32[name] || SHAPES_32.layers;

    if (pack === 'glass-prism') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<defs><linearGradient id="gp_' + uid + '" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/><stop offset="45%" stop-color="' + accent2 + '" stop-opacity="0.55"/><stop offset="100%" stop-color="' + accent + '" stop-opacity="0.18"/></linearGradient></defs>' +
        '<g fill="url(#gp_' + uid + ')" stroke="rgba(255,255,255,0.82)" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
        '<g stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + s.front + '</g></svg>';
    }
    if (pack === 'monoline-gold') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<g fill="rgba(197,160,89,0.10)" stroke="#E6C987" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
        '<g stroke="#C5A059" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + s.front + '</g></svg>';
    }
    if (pack === 'pixel') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none" shape-rendering="crispEdges">' +
        '<g fill="var(--bc-accent)" stroke="var(--bc-accent-2)" stroke-width="2.2">' + s.back + '</g>' +
        '<g stroke="#FFFFFF" stroke-width="2">' + s.front + '</g></svg>';
    }
    if (pack === '3d-outline') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<defs><linearGradient id="g3d_' + uid + '" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="' + accent2 + '" stop-opacity="0.82"/><stop offset="100%" stop-color="' + accent + '" stop-opacity="0.24"/></linearGradient></defs>' +
        '<g transform="translate(1.5,1.8)" fill="' + accent + '" opacity="0.25">' + s.back + '</g>' +
        '<g fill="url(#g3d_' + uid + ')" stroke="#F4F4F8" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
        '<g stroke="' + accent2 + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + s.front + '</g></svg>';
    }
    if (pack === 'cartoon') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<defs><linearGradient id="c_' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + accent2 + '"/><stop offset="60%" stop-color="' + accent + '"/><stop offset="100%" stop-color="color-mix(in srgb, ' + accent + ' 70%, #000)"/></linearGradient></defs>' +
        '<g transform="translate(1.8,2)" fill="#06060D" opacity="0.55">' + s.back + '</g>' +
        '<g fill="url(#c_' + uid + ')" stroke="#06060D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
        '<g fill="#FFF7D6" stroke="#06060D" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + s.front + '</g>' +
        '<circle cx="11.5" cy="10.5" r="1.6" fill="#FFFFFF" opacity="0.9"/></svg>';
    }
    if (pack === 'clay') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<defs><linearGradient id="cl_' + uid + '" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="28%" stop-color="' + accent2 + '"/><stop offset="100%" stop-color="' + accent + '"/></linearGradient></defs>' +
        '<g fill="url(#cl_' + uid + ')" stroke="rgba(255,255,255,0.45)" stroke-width="1.4" stroke-linejoin="round">' + s.back + '</g>' +
        '<g stroke="#141827" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="rgba(255,255,255,0.55)">' + s.front + '</g></svg>';
    }
    if (pack === 'neon') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<g fill="' + accent + '" fill-opacity="0.24" stroke="' + accent2 + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
        '<g stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + s.front + '</g></svg>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
      '<g stroke="' + accent2 + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
      '<g stroke="#F4F4F8" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + s.front + '</g></svg>';
  }

  class BroCodeIcon extends HTMLElement {
    static get observedAttributes() { return ['name', 'pack', 'size', 'box', 'idle', 'accent', 'accent2', 'logo']; }
    connectedCallback() {
      this.render();
      if (!this._bcBound) {
        this._bcBound = true;
        this.addEventListener('click', () => {
          const scope = this.closest('[data-bc-icon]') || document.body;
          const pack = this.getAttribute('pack') || (scope && scope.getAttribute('data-bc-icon')) || '3d-outline-signature';
          if (pack === 'live-emoji') {
            triggerBurst(this);
            spawnEmojiParticles(this, this.getAttribute('name') || 'spark');
          }
        });
      }
    }
    attributeChangedCallback() { this.render(); }
    render() {
      const scope = this.closest('[data-bc-icon]') || document.body;
      const logoStyle = (scope && scope.getAttribute('data-bc-logo')) || document.documentElement.getAttribute('data-bc-logo') || 'emblem-badge';
      let pack = this.getAttribute('pack') || (scope && scope.getAttribute('data-bc-icon')) || '3d-outline-signature';
      const isLogo = this.hasAttribute('logo');
      if (isLogo && logoStyle === 'live-totem') pack = 'live-emoji';
      const name = this.getAttribute('name') || 'layers';
      const size = Number(this.getAttribute('size') || 22);
      const box = Number(this.getAttribute('box') || 40);
      const c1 = this.getAttribute('accent') || '';
      const c2 = this.getAttribute('accent2') || '';
      const idle = this.hasAttribute('idle') ? ' bc-idle-target' : '';
      const logoCls = isLogo ? ' bc-logo-box' : '';
      const customStyle = 'width:' + box + 'px;height:' + box + 'px;' + (c1 ? '--bc-icon-color:' + c1 + ';' : '');
      this.innerHTML = '<span class="bc-icon-box bc-pack-' + pack + logoCls + idle + '" style="' + customStyle + '">' + buildIconSvg(name, pack, size, c1, c2) + '</span>';
    }
  }
  if (!customElements.get('bc-icon')) customElements.define('bc-icon', BroCodeIcon);

  function applyEcosystemStyle(styleCfg, appId, targetEl) {
    const el = targetEl || document.body;
    const pal = APP_PALETTES[appId] || APP_PALETTES.studio;
    if (!el || !styleCfg) return;
    const appLayout = (styleCfg.app_layouts && styleCfg.app_layouts[appId]) ||
      (LAYOUT_COMBOS[styleCfg.layout_combo] && LAYOUT_COMBOS[styleCfg.layout_combo].apps[appId]) ||
      'ops-rail-split';

    const targets = targetEl ? [el] : [document.documentElement, document.body];
    targets.forEach((t) => {
      if (!t) return;
      t.setAttribute('data-bc-surface', styleCfg.surface || 'velvet');
      t.setAttribute('data-bc-icon', styleCfg.icon_pack || '3d-outline-signature');
      t.setAttribute('data-bc-logo', styleCfg.logo_style || 'emblem-badge');
      t.setAttribute('data-bc-element', styleCfg.element_skin || 'matte-float');
      t.setAttribute('data-bc-button', styleCfg.button_style || 'matte-tactile');
      t.setAttribute('data-bc-motion', styleCfg.motion || 'spring');
      t.setAttribute('data-bc-layout', appLayout);
      t.setAttribute('data-bc-finish', styleCfg.finish || 'satin');
      t.setAttribute('data-bc-glow', styleCfg.glow || 'on');
      t.setAttribute('data-bc-orbs', styleCfg.orbs || 'on');
      t.setAttribute('data-bc-idle', String(!!styleCfg.idle_motion));
      t.style.setProperty('--bc-accent', pal.accent);
      t.style.setProperty('--bc-accent-2', pal.accent2);
      t.style.setProperty('--bc-glow', pal.glow);
    });
    el.querySelectorAll('bc-icon').forEach((ic) => { if (typeof ic.render === 'function') ic.render(); });
  }

  function triggerBurst(iconHost) {
    const box = iconHost && iconHost.querySelector ? iconHost.querySelector('.bc-icon-box') : null;
    if (!box) return;
    box.classList.remove('bc-anim-burst');
    void box.offsetWidth;
    box.classList.add('bc-anim-burst');
  }

  function upgradeHostAppLogos(appId, styleCfg) {
    const pal = APP_PALETTES[appId] || APP_PALETTES.studio;
    const selectors = '[data-bc-app-logo], .auth-brand-icon, .k-brand-icon, .brand-mark';
    document.querySelectorAll(selectors).forEach((node) => {
      if (node.dataset.bcLogoUpgraded === '1' && node.querySelector('bc-icon')) {
        node.querySelector('bc-icon').render();
        return;
      }
      node.dataset.bcLogoUpgraded = '1';
      node.innerHTML = '<bc-icon name="' + appId + '" logo size="22" box="38" accent="' + pal.accent + '" accent2="' + pal.accent2 + '" idle></bc-icon>';
    });
    // Also update document favicon to match active Studio logo/icon style
    try {
      const link = document.querySelector('link[rel="icon"]') || (function () {
        const l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); return l;
      })();
      if (styleCfg.icon_pack === 'live-emoji' || styleCfg.logo_style === 'live-totem') {
        const em = (LIVE_EMOJI_MAP[appId] || LIVE_EMOJI_MAP.brandCube).glyph;
        link.type = 'image/svg+xml';
        link.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#141519"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="38">' + em + '</text></svg>');
      }
    } catch (_) {}
  }

  function injectOwnerLauncher(scope) {
    if (scope !== 'owner' || document.getElementById('bcOwnerStudioFab')) return;
    const a = document.createElement('a');
    a.id = 'bcOwnerStudioFab';
    a.className = 'bc-owner-studio-fab';
    a.href = STUDIO_ORIGIN;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.innerHTML = '<span>✦</span><span>Design Studio</span>';
    document.body.appendChild(a);
  }

  async function detectViewerIdentity() {
    let email = '';
    let org = '';
    let tier = '';
    try {
      const saved = JSON.parse(localStorage.getItem('bc_viewer_identity_v1') || 'null');
      if (saved && saved.email) { email = saved.email; org = saved.org || ''; tier = saved.tier || ''; }
    } catch (_) {}
    const probes = ['/api/auth/me', '/api/status', '/api/v1/auth/me'];
    for (const ep of probes) {
      try {
        const r = await fetch(ep, { credentials: 'include' });
        if (!r.ok) continue;
        const d = await r.json();
        const foundEmail = (d && (d.email || (d.user && d.user.email) || (d.me && d.me.email))) || '';
        const foundOrg = (d && (d.orgSlug || d.organizationSlug || (d.account && d.account.slug))) || '';
        const foundTier = (d && (d.tier || (d.plan && d.plan.id))) || '';
        if (foundEmail) {
          email = foundEmail; org = foundOrg || org; tier = foundTier || tier;
          try { localStorage.setItem('bc_viewer_identity_v1', JSON.stringify({ email, org, tier })); } catch (_) {}
          break;
        }
      } catch (_) {}
    }
    return { email, org, tier };
  }

  function initInteractions() {
    document.addEventListener('pointermove', function (e) {
      document.querySelectorAll('.bc-aura').forEach(function (el) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    if ('IntersectionObserver' in global) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('bc-anim-stagger');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
      document.querySelectorAll('[data-bc-reveal]').forEach(function (el) { obs.observe(el); });
    }
  }

  async function hydrateConnectedApp() {
    const script = document.querySelector('script[data-app]');
    if (!script) return;
    const appId = (script.getAttribute('data-app') || 'studio').toLowerCase();
    const resolveUrl = script.getAttribute('data-resolve-url') || DEFAULT_RESOLVE_URL;
    const identity = await detectViewerIdentity();

    try {
      const params = new URLSearchParams({ app: appId });
      if (identity.email) params.set('email', identity.email);
      if (identity.org) params.set('org', identity.org);
      if (identity.tier) params.set('tier', identity.tier);
      const res = await fetch(resolveUrl + '?' + params.toString(), { credentials: 'include', cache: 'no-store' });
      if (!res.ok) return;
      const payload = await res.json();
      if (payload && payload.eligible && payload.style) {
        document.documentElement.setAttribute('data-bc-connected', 'true');
        applyEcosystemStyle(payload.style, appId);
        upgradeHostAppLogos(appId, payload.style);
        injectOwnerLauncher(payload.scope);
        // Re-upgrade logos if SPA mounts dynamically
        setTimeout(() => upgradeHostAppLogos(appId, payload.style), 900);
      }
    } catch (_) {}
  }

  global.BroCodeUI = {
    version: '2.1.0',
    STUDIO_ORIGIN,
    DEFAULT_RESOLVE_URL,
    APP_PALETTES,
    LAYOUT_COMBOS,
    DEFAULT_ECOSYSTEM_STYLE,
    ICON_CATALOG,
    LIVE_EMOJI_MAP,
    buildIconSvg,
    applyEcosystemStyle,
    triggerBurst,
    spawnEmojiParticles
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initInteractions(); hydrateConnectedApp(); });
  } else {
    initInteractions(); hydrateConnectedApp();
  }
})(window);
