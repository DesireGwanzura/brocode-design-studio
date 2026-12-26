/* ============================================================================
   BroCode Intellect — Unified Ecosystem Style & <bc-icon> Runtime SDK v2.0.0
   42 Bespoke 32x32 Icons · 7 Icon Packs · 11 Surfaces · 6 Skins · 6 Buttons · 5 Motions
   Drop into any BroCode app (<head>):
     <link rel="stylesheet" href="./sdk/v1/brocode-ui.css" />
     <script src="./sdk/v1/brocode-ui.js" data-app="gaia" data-style-url="./sdk/v1/ecosystem-style.json" defer></script>
   ============================================================================ */
(function (global) {
  'use strict';

  const APP_PALETTES = {
    studio:    { id: 'studio',    name: 'BroCode Studio', sub: 'Website & ZAR Scope', layer: 'Brand & Portal',       domain: 'brocodeintellect.netlify.app',          stack: 'Netlify Static', accent: '#C5A059', accent2: '#E6C987', glow: 'rgba(197,160,89,0.34)', nav: ['Home', 'Solutions', 'Work', 'Pricing', 'Company'], headline: 'We Architect & Ship Production Software & AI', subline: 'Principal-led engineering studio in Centurion, SA · 100% IP Ownership.' },
    one:       { id: 'one',       name: 'ONE Workspace',  sub: 'Ops, Drive & Guests', layer: 'Layer 3 · Execution',  domain: 'one-production-8b7fb5c3.up.railway.app', stack: 'Railway Node',   accent: '#8B5CF6', accent2: '#C4B5FD', glow: 'rgba(139,92,246,0.34)', nav: ['Overview', 'Partitions', 'Drive Docs', 'Guest Portals', 'Exports'], headline: 'Central Tenant Operations & Drive Sync', subline: 'BUS-001 workspace, tokenized Guest Portals & pure-Node PDF 1.4 exports.' },
    gaia:      { id: 'gaia',      name: 'GAIA Oversight', sub: 'Advisory & L2 Gates', layer: 'Layer 2 · Intelligence',domain: 'gaia-production-ab71bb7f.up.railway.app',stack: 'Railway Node',   accent: '#10B981', accent2: '#6EE7B7', glow: 'rgba(16,185,129,0.32)', nav: ['Advisory', 'L2 Gates', 'Policies', 'Webhooks', 'Audit'], headline: 'Operational Intelligence & Policy Oversight', subline: 'Live Business OS reads & cryptographically signed HMAC approvals.' },
    leadforge: { id: 'leadforge', name: 'LeadForge CRM',  sub: 'Pipeline & Outbox',   layer: 'Layer 4 · Revenue',    domain: 'leadforge-production-2d96e7e5.up.railway.app', stack: 'Spring Boot', accent: '#5B8CFF', accent2: '#93C5FD', glow: 'rgba(91,140,255,0.34)', nav: ['Pipeline', 'Leads', 'Outbox', 'Drafts', 'Analytics'], headline: 'Revenue Pipeline & 6-Stage Kanban', subline: 'Transactional outbox sync to ONE & AI-assisted outreach drafting.' },
    applyos:   { id: 'applyos',   name: 'ApplyOS + HCE',  sub: 'Talent & 5 Weights',  layer: 'Layer 4 · Matching',   domain: 'applyos-production-2d930208.up.railway.app', stack: 'Java 25 HCE',  accent: '#38BDF8', accent2: '#BAE6FD', glow: 'rgba(56,189,248,0.34)', nav: ['Matches', 'Vacancies', '5 Weights', 'CV Vault', 'Recruiter'], headline: 'Deterministic + LLM Talent Matching', subline: 'Java 25 HCE engine with 5 transparent priority weights & 0 B server PDFs.' },
    fxengine:  { id: 'fxengine',  name: 'FX Engine',      sub: 'Quant & 12-Gate Lock',layer: 'Layer 4 · Research',   domain: 'fx-engine-production.up.railway.app',   stack: 'FastAPI Quant',  accent: '#F59E0B', accent2: '#FDE68A', glow: 'rgba(245,158,11,0.34)', nav: ['Terminal', 'Monte Carlo', '12-Gate Lock', 'Risk', 'Telemetry'], headline: 'Multi-Asset Quant Research Terminal', subline: 'OHLCV analytics, Monte Carlo envelopes & 12-Gate institutional safety lock.' }
  };

  const DEFAULT_ECOSYSTEM_STYLE = {
    preset_name: 'Original Matte Velvet ★',
    surface: 'velvet',
    icon_pack: '3d-outline-signature',
    element_skin: 'matte-float',
    button_style: 'matte-tactile',
    motion: 'spring',
    finish: 'satin',
    glow: 'on',
    orbs: 'on',
    idle_motion: false
  };

  /* ==========================================================================
     42 BESPOKE 32x32 SUITE ICONS (6 CATEGORIES)
     Every icon has back + front + optional accent detail paths so it renders
     cleanly across all 7 Icon Packs and follows logo/app palette changes.
     ========================================================================== */
  const ICON_CATALOG = [
    // Brand & Apps (8)
    { id: 'brandCube',   label: 'BroCode Emblem', cat: 'Brand & Apps' },
    { id: 'studio',      label: 'BroCode Studio', cat: 'Brand & Apps' },
    { id: 'one',         label: 'ONE Stack',      cat: 'Brand & Apps' },
    { id: 'gaia',        label: 'GAIA Orb',       cat: 'Brand & Apps' },
    { id: 'leadforge',   label: 'LeadForge Flame',cat: 'Brand & Apps' },
    { id: 'applyos',     label: 'ApplyOS Radar',  cat: 'Brand & Apps' },
    { id: 'fxengine',    label: 'FX Chart Frame', cat: 'Brand & Apps' },
    { id: 'tokens',      label: 'UI Tokens Orb',  cat: 'Brand & Apps' },
    // Navigation & Core (8)
    { id: 'home',        label: 'Command Home',   cat: 'Navigation & Core' },
    { id: 'compass',     label: 'Explore Route',  cat: 'Navigation & Core' },
    { id: 'layers',      label: 'Stack Layers',   cat: 'Navigation & Core' },
    { id: 'grid',        label: 'Bento Matrix',   cat: 'Navigation & Core' },
    { id: 'search',      label: 'Global Search',  cat: 'Navigation & Core' },
    { id: 'settings',    label: 'System Gear',    cat: 'Navigation & Core' },
    { id: 'bell',        label: 'Smart Alerts',   cat: 'Navigation & Core' },
    { id: 'sliders',     label: 'Priority Weights',cat: 'Navigation & Core' },
    // Operations & CRM (7)
    { id: 'kanban',      label: 'Kanban Board',   cat: 'Operations & CRM' },
    { id: 'briefcase',   label: 'Client Deals',   cat: 'Operations & CRM' },
    { id: 'users',       label: 'Tenants & Team', cat: 'Operations & CRM' },
    { id: 'mail',        label: 'Outbox Mail',    cat: 'Operations & CRM' },
    { id: 'calendar',    label: 'Sprints & Dates',cat: 'Operations & CRM' },
    { id: 'inbox',       label: 'Inbound Queue',  cat: 'Operations & CRM' },
    { id: 'megaphone',   label: 'Campaigns',      cat: 'Operations & CRM' },
    // AI & Developer (8)
    { id: 'orb',         label: 'AI Core Orb',    cat: 'AI & Developer' },
    { id: 'spark',       label: 'AI Co-Pilot',    cat: 'AI & Developer' },
    { id: 'cpu',         label: 'Compute Engine', cat: 'AI & Developer' },
    { id: 'terminal',    label: 'Console CLI',    cat: 'AI & Developer' },
    { id: 'code',        label: 'SDK & Code',     cat: 'AI & Developer' },
    { id: 'webhook',     label: 'HMAC Webhook',   cat: 'AI & Developer' },
    { id: 'database',    label: 'Supabase RLS',   cat: 'AI & Developer' },
    { id: 'cloud',       label: 'Cloud Deploy',   cat: 'AI & Developer' },
    // Finance & Quant (5)
    { id: 'chart',       label: 'Trend Analytics',cat: 'Finance & Quant' },
    { id: 'candlestick', label: 'OHLCV Candles',  cat: 'Finance & Quant' },
    { id: 'coin',        label: 'ZAR Billing',    cat: 'Finance & Quant' },
    { id: 'wallet',      label: 'Treasury Vault', cat: 'Finance & Quant' },
    { id: 'target',      label: 'HCE Matching',   cat: 'Finance & Quant' },
    // Governance & Actions (6)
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
    leadforge:   { back: '<path d="M17.5 4.5C21.5 8.5 23 12.5 23 17C23 21.8 19.6 26.5 16 27.5C12.4 26.5 9 21.8 9 17C9 14.5 9.8 12.2 11.2 10.3C11.6 12.3 13 13.5 14 13.5C14 9.5 15.6 6.5 17.5 4.5Z"/>', front: '<path d="M16 23.5C17.8 22.8 19 21 19 19C19 17.4 18 16 16.7 15.2C16.3 17 15.2 17.8 14.3 17.8C13.5 18.8 13.2 19.8 13.4 21C13.8 22.4 14.8 23.2 16 23.5Z"/>' },
    applyos:     { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<circle cx="16" cy="16" r="5.5" stroke-dasharray="2.5 2.5"/><path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5"/>' },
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

  function buildSignature3dSvg(name, c1, c2, size) {
    const gid = 'gsig_' + name + '_' + Math.random().toString(36).slice(2, 6);
    const s = SHAPES_32[name] || SHAPES_32.layers;
    // Official BroCode Intellect Emblem (Open Hex + Curved <> + Split Aperture + Core Dot)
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
    // Exact Prototype 1 signature multi-tone treatment for tokens orb & brand cube
    if (name === 'tokens') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<circle cx="16" cy="16" r="10.5" fill="' + c1 + '" fill-opacity="0.18" stroke="' + c2 + '" stroke-width="1.75"/>' +
        '<circle cx="12.5" cy="13" r="2" fill="#F6E2AE"/>' +
        '<circle cx="19.5" cy="12.5" r="2" fill="#38BDF8"/>' +
        '<circle cx="19" cy="19.5" r="2" fill="#10B981"/>' +
        '<circle cx="12.5" cy="19.5" r="1.8" fill="#8B5CF6"/></svg>';
    }
    if (name === 'leadforge') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<defs><linearGradient id="' + gid + '" x1="8" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="' + c2 + '" stop-opacity="0.52"/><stop offset="100%" stop-color="' + c1 + '" stop-opacity="0.14"/></linearGradient></defs>' +
        '<g fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75" stroke-linejoin="round">' + s.back + '</g>' +
        '<g fill="#E6C987" fill-opacity="0.45" stroke="#FAF0CA" stroke-width="1.25" stroke-linejoin="round">' + s.front + '</g></svg>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
      '<defs><linearGradient id="' + gid + '" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="' + c2 + '" stop-opacity="0.50"/>' +
      '<stop offset="100%" stop-color="' + c1 + '" stop-opacity="0.12"/>' +
      '</linearGradient></defs>' +
      '<g fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + s.back + '</g>' +
      '<g fill="none" stroke="#FAF6E8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.9">' + s.front + '</g></svg>';
  }

  function buildPixelFallback(name, size) {
    const px = {
      home:      '<rect x="13" y="5" width="6" height="4"/><rect x="9" y="9" width="14" height="4"/><rect x="5" y="13" width="22" height="4"/><rect x="8" y="17" width="16" height="10" fill="var(--bc-accent)"/><rect x="13" y="20" width="6" height="7" fill="#090717"/>',
      layers:    '<rect x="5" y="6" width="22" height="5" fill="var(--bc-accent-2)"/><rect x="5" y="14" width="22" height="5" fill="var(--bc-accent)"/><rect x="5" y="22" width="22" height="5" fill="var(--bc-accent-2)" opacity="0.65"/>',
      orb:       '<rect x="10" y="5" width="12" height="4"/><rect x="6" y="9" width="20" height="14" fill="var(--bc-accent)"/><rect x="10" y="23" width="12" height="4"/><rect x="13" y="13" width="6" height="6" fill="#FFF"/>',
      kanban:    '<rect x="5" y="6" width="6" height="20" fill="var(--bc-accent)"/><rect x="13" y="6" width="6" height="14" fill="var(--bc-accent-2)"/><rect x="21" y="6" width="6" height="17" fill="#FFF"/>',
      chart:     '<rect x="5" y="18" width="5" height="9" fill="var(--bc-accent-2)"/><rect x="13" y="12" width="5" height="15" fill="var(--bc-accent)"/><rect x="21" y="6" width="5" height="21" fill="#FFF"/>',
      shield:    '<rect x="7" y="5" width="18" height="4"/><rect x="7" y="9" width="18" height="10" fill="var(--bc-accent)"/><rect x="10" y="19" width="12" height="5" fill="var(--bc-accent)"/><rect x="13" y="24" width="6" height="3"/><rect x="12" y="12" width="8" height="5" fill="#090717"/>',
      bolt:      '<rect x="15" y="4" width="7" height="5"/><rect x="11" y="9" width="7" height="5"/><rect x="7" y="14" width="18" height="5" fill="var(--bc-accent)"/><rect x="13" y="19" width="7" height="5"/><rect x="10" y="24" width="7" height="4"/>',
      rocket:    '<rect x="13" y="4" width="6" height="5"/><rect x="10" y="9" width="12" height="10" fill="var(--bc-accent)"/><rect x="13" y="11" width="6" height="5" fill="#FFF"/><rect x="6" y="17" width="4" height="6"/><rect x="22" y="17" width="4" height="6"/><rect x="12" y="21" width="8" height="5" fill="#FDE68A"/>'
    };
    if (px[name]) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="var(--bc-accent-2)" shape-rendering="crispEdges">' + px[name] + '</svg>';
    }
    const s = SHAPES_32[name] || SHAPES_32.spark;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none" shape-rendering="crispEdges">' +
      '<g fill="var(--bc-accent)" stroke="var(--bc-accent-2)" stroke-width="2.2">' + s.back + '</g>' +
      '<g stroke="#FFFFFF" stroke-width="2">' + s.front + '</g></svg>';
  }

  function buildIconSvg(name, pack, size, c1, c2) {
    const accent = c1 || 'var(--bc-accent)';
    const accent2 = c2 || 'var(--bc-accent-2)';
    if (pack === '3d-outline-signature') return buildSignature3dSvg(name, accent, accent2, size);
    if (pack === 'pixel') return buildPixelFallback(name, size);

    const uid = name + '_' + pack + '_' + Math.random().toString(36).slice(2, 6);
    const s = SHAPES_32[name] || SHAPES_32.layers;

    if (pack === '3d-outline') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
        '<defs><linearGradient id="g3d_' + uid + '" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="' + accent2 + '" stop-opacity="0.82"/>' +
        '<stop offset="100%" stop-color="' + accent + '" stop-opacity="0.24"/>' +
        '</linearGradient></defs>' +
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
    static get observedAttributes() { return ['name', 'pack', 'size', 'box', 'idle', 'accent', 'accent2']; }
    connectedCallback() { this.render(); }
    attributeChangedCallback() { this.render(); }
    render() {
      const scope = this.closest('[data-bc-icon]') || document.body;
      const pack = this.getAttribute('pack') || (scope && scope.getAttribute('data-bc-icon')) || '3d-outline-signature';
      const name = this.getAttribute('name') || 'layers';
      const size = Number(this.getAttribute('size') || 22);
      const box = Number(this.getAttribute('box') || 40);
      const c1 = this.getAttribute('accent') || '';
      const c2 = this.getAttribute('accent2') || '';
      const idle = this.hasAttribute('idle') ? ' bc-idle-target' : '';
      const customStyle = 'width:' + box + 'px;height:' + box + 'px;' + (c1 ? '--bc-icon-color:' + c1 + ';' : '');
      this.innerHTML = '<span class="bc-icon-box bc-pack-' + pack + idle + '" style="' + customStyle + '">' + buildIconSvg(name, pack, size, c1, c2) + '</span>';
    }
  }
  if (!customElements.get('bc-icon')) customElements.define('bc-icon', BroCodeIcon);

  function applyEcosystemStyle(styleCfg, appId, targetEl) {
    const el = targetEl || document.body;
    const pal = APP_PALETTES[appId] || APP_PALETTES.studio;
    if (!el || !styleCfg) return;
    el.setAttribute('data-bc-surface', styleCfg.surface || 'velvet');
    el.setAttribute('data-bc-icon', styleCfg.icon_pack || '3d-outline-signature');
    el.setAttribute('data-bc-element', styleCfg.element_skin || 'matte-float');
    el.setAttribute('data-bc-button', styleCfg.button_style || 'matte-tactile');
    el.setAttribute('data-bc-motion', styleCfg.motion || 'spring');
    el.setAttribute('data-bc-finish', styleCfg.finish || 'satin');
    el.setAttribute('data-bc-glow', styleCfg.glow || 'on');
    el.setAttribute('data-bc-orbs', styleCfg.orbs || 'on');
    el.setAttribute('data-bc-idle', String(!!styleCfg.idle_motion));
    el.style.setProperty('--bc-accent', pal.accent);
    el.style.setProperty('--bc-accent-2', pal.accent2);
    el.style.setProperty('--bc-glow', pal.glow);
    el.querySelectorAll('bc-icon').forEach(ic => { if (typeof ic.render === 'function') ic.render(); });
  }

  function triggerBurst(iconHost) {
    const box = iconHost && iconHost.querySelector ? iconHost.querySelector('.bc-icon-box') : null;
    if (!box) return;
    box.classList.remove('bc-anim-burst');
    void box.offsetWidth;
    box.classList.add('bc-anim-burst');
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
    const appId = script.getAttribute('data-app') || 'studio';
    const cacheKey = 'bc_ecosystem_style_v2';
    let style = Object.assign({}, DEFAULT_ECOSYSTEM_STYLE);
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && cached.surface) style = cached;
    } catch (_) {}
    applyEcosystemStyle(style, appId, document.body);

    const supabaseUrl = script.getAttribute('data-supabase-url');
    const supabaseKey = script.getAttribute('data-supabase-key');
    const styleUrl = script.getAttribute('data-style-url');
    try {
      let fresh = null;
      if (supabaseUrl && supabaseKey) {
        const res = await fetch(supabaseUrl.replace(/\/$/, '') + '/rest/v1/ecosystem_active_style?id=eq.global&select=*&limit=1', {
          headers: { apikey: supabaseKey, Authorization: 'Bearer ' + supabaseKey }
        });
        if (res.ok) {
          const rows = await res.json();
          if (rows && rows[0]) fresh = rows[0];
        }
      } else if (styleUrl) {
        const res = await fetch(styleUrl, { cache: 'no-cache' });
        if (res.ok) fresh = await res.json();
      }
      if (fresh && fresh.surface) {
        applyEcosystemStyle(fresh, appId, document.body);
        try { localStorage.setItem(cacheKey, JSON.stringify(fresh)); } catch (_) {}
      }
    } catch (_) {}
  }

  global.BroCodeUI = {
    version: '2.0.0',
    APP_PALETTES,
    DEFAULT_ECOSYSTEM_STYLE,
    ICON_CATALOG,
    buildIconSvg,
    applyEcosystemStyle,
    triggerBurst
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initInteractions(); hydrateConnectedApp(); });
  } else {
    initInteractions(); hydrateConnectedApp();
  }
})(window);
