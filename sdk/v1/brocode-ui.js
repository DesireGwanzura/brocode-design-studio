/* ============================================================================
   BroCode Intellect — Unified Ecosystem Style & <bc-icon> Runtime SDK v1.1.0
   Drop into any BroCode app (<head>):
     <link rel="stylesheet" href="./sdk/v1/brocode-ui.css" />
     <script src="./sdk/v1/brocode-ui.js" data-app="gaia" data-style-url="./sdk/v1/ecosystem-style.json" defer></script>
   ============================================================================ */
(function (global) {
  'use strict';

  const APP_PALETTES = {
    studio:    { id: 'studio',    name: 'BroCode Studio', domain: 'brocodeintellect.netlify.app',          stack: 'Netlify Static', accent: '#C5A059', accent2: '#E6C987', glow: 'rgba(197,160,89,0.34)', nav: ['Home', 'Solutions', 'Work', 'Pricing', 'Company'], headline: 'We Architect & Ship Production Software & AI', sub: 'Principal-led engineering studio in Centurion, SA · 100% IP Ownership.' },
    one:       { id: 'one',       name: 'ONE Workspace',  domain: 'one-production-8b7fb5c3.up.railway.app', stack: 'Railway Node',   accent: '#8B5CF6', accent2: '#C4B5FD', glow: 'rgba(139,92,246,0.34)', nav: ['Overview', 'Partitions', 'Drive Docs', 'Guest Portals', 'Exports'], headline: 'Central Tenant Operations & Drive Sync', sub: 'BUS-001 workspace, tokenized Guest Portals & pure-Node PDF 1.4 exports.' },
    gaia:      { id: 'gaia',      name: 'GAIA Oversight', domain: 'gaia-production-ab71bb7f.up.railway.app',stack: 'Railway Node',   accent: '#10B981', accent2: '#6EE7B7', glow: 'rgba(16,185,129,0.32)', nav: ['Advisory', 'L2 Gates', 'Policies', 'Webhooks', 'Audit'], headline: 'Operational Intelligence & Policy Oversight', sub: 'Live Business OS reads & cryptographically signed HMAC approvals.' },
    leadforge: { id: 'leadforge', name: 'LeadForge CRM',  domain: 'leadforge-production-2d96e7e5.up.railway.app', stack: 'Spring Boot', accent: '#5B8CFF', accent2: '#93C5FD', glow: 'rgba(91,140,255,0.34)', nav: ['Pipeline', 'Leads', 'Outbox', 'Drafts', 'Analytics'], headline: 'Revenue Pipeline & 6-Stage Kanban', sub: 'Transactional outbox sync to ONE & AI-assisted outreach drafting.' },
    applyos:   { id: 'applyos',   name: 'ApplyOS + HCE',  domain: 'applyos-production-2d930208.up.railway.app', stack: 'Java 25 HCE',  accent: '#38BDF8', accent2: '#BAE6FD', glow: 'rgba(56,189,248,0.34)', nav: ['Matches', 'Vacancies', '5 Weights', 'CV Vault', 'Recruiter'], headline: 'Deterministic + LLM Talent Matching', sub: 'Java 25 HCE engine with 5 transparent priority weights & 0 B server PDFs.' },
    fxengine:  { id: 'fxengine',  name: 'FX Engine',      domain: 'fx-engine-production.up.railway.app',   stack: 'FastAPI Quant',  accent: '#F59E0B', accent2: '#FDE68A', glow: 'rgba(245,158,11,0.34)', nav: ['Terminal', 'Monte Carlo', '12-Gate Lock', 'Risk', 'Telemetry'], headline: 'Multi-Asset Quant Research Terminal', sub: 'OHLCV analytics, Monte Carlo envelopes & 12-Gate institutional safety lock.' }
  };

  const DEFAULT_ECOSYSTEM_STYLE = {
    preset_name: 'Original Matte Velvet',
    surface: 'velvet',
    icon_pack: '3d-outline',
    element_skin: 'matte-float',
    motion: 'spring',
    idle_motion: false
  };

  function buildOriginal3dSvg(kind, c1, c2, size) {
    const gid = 'g3d_' + kind + '_' + Math.random().toString(36).slice(2, 6);
    const map = {
      home:   '<path d="M5.5 14.5L16 5.5L26.5 14.5V25.5C26.5 26.3 25.8 27 25 27H19.5V19.5H12.5V27H7C6.2 27 5.5 26.3 5.5 25.5V14.5Z" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75" stroke-linejoin="round"/>',
      layers: '<path d="M16 5L27 11L16 17L5 11L16 5Z" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M5 16.5L16 22.5L27 16.5M5 21.5L16 27.5L27 21.5" stroke="' + c2 + '" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.85"/>',
      orb:    '<circle cx="16" cy="16" r="10.5" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75"/><ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="' + c2 + '" stroke-width="1.35" stroke-opacity="0.75"/><circle cx="16" cy="16" r="2.6" fill="' + c2 + '"/>',
      kanban: '<rect x="4.5" y="5.5" width="6.5" height="21" rx="2.5" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.6"/><rect x="12.75" y="5.5" width="6.5" height="15" rx="2.5" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.6"/><rect x="21" y="5.5" width="6.5" height="18" rx="2.5" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.6"/>',
      target: '<circle cx="16" cy="16" r="10.5" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75"/><circle cx="16" cy="16" r="5.5" stroke="' + c2 + '" stroke-width="1.5" stroke-dasharray="2.5 2.5"/><path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5" stroke="' + c2 + '" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>',
      chart:  '<rect x="4.5" y="6.5" width="23" height="19" rx="5.5" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75"/><path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5" stroke="' + c2 + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22.5" cy="11.5" r="1.8" fill="' + c2 + '"/>',
      shield: '<path d="M16 4L26 8V15.5C26 21.8 21.8 26.2 16 28C10.2 26.2 6 21.8 6 15.5V8L16 4Z" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="' + c2 + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      bolt:   '<path d="M17.5 4L7.5 17.5H15.5L14 28L24.5 14.5H16.5L17.5 4Z" fill="url(#' + gid + ')" stroke="' + c2 + '" stroke-width="1.75" stroke-linejoin="round"/>'
    };
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none">' +
      '<defs><linearGradient id="' + gid + '" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="' + c2 + '" stop-opacity="0.48"/>' +
      '<stop offset="100%" stop-color="' + c1 + '" stop-opacity="0.10"/>' +
      '</linearGradient></defs>' + (map[kind] || map.layers) + '</svg>';
  }

  const SHAPES_32 = {
    home:   { back: '<path d="M5.5 14.5L16 5.5L26.5 14.5V25.5C26.5 26.3 25.8 27 25 27H7C6.2 27 5.5 26.3 5.5 25.5V14.5Z"/>', front: '<path d="M12.5 27V19.5H19.5V27"/>' },
    layers: { back: '<path d="M16 5L27 11L16 17L5 11L16 5Z"/>', front: '<path d="M5 16.5L16 22.5L27 16.5M5 21.5L16 27.5L27 21.5"/>' },
    orb:    { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<ellipse cx="16" cy="16" rx="10.5" ry="4.5"/><circle cx="16" cy="16" r="2.6"/>' },
    kanban: { back: '<rect x="4.5" y="5.5" width="6.5" height="21" rx="2.5"/><rect x="12.75" y="5.5" width="6.5" height="15" rx="2.5"/><rect x="21" y="5.5" width="6.5" height="18" rx="2.5"/>', front: '' },
    target: { back: '<circle cx="16" cy="16" r="10.5"/>', front: '<circle cx="16" cy="16" r="5.5"/><path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5"/>' },
    chart:  { back: '<rect x="4.5" y="6.5" width="23" height="19" rx="5.5"/>', front: '<path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5"/><circle cx="22.5" cy="11.5" r="1.8"/>' },
    shield: { back: '<path d="M16 4L26 8V15.5C26 21.8 21.8 26.2 16 28C10.2 26.2 6 21.8 6 15.5V8L16 4Z"/>', front: '<path d="M12.5 16L15 18.5L20 13.5"/>' },
    bolt:   { back: '<path d="M17.5 4L7.5 17.5H15.5L14 28L24.5 14.5H16.5L17.5 4Z"/>', front: '' }
  };

  const PIXEL_32 = {
    home:   '<rect x="13" y="5" width="6" height="4"/><rect x="9" y="9" width="14" height="4"/><rect x="5" y="13" width="22" height="4"/><rect x="8" y="17" width="16" height="10" fill="var(--bc-accent)"/><rect x="13" y="20" width="6" height="7" fill="#090717"/>',
    layers: '<rect x="5" y="6" width="22" height="5" fill="var(--bc-accent-2)"/><rect x="5" y="14" width="22" height="5" fill="var(--bc-accent)"/><rect x="5" y="22" width="22" height="5" fill="var(--bc-accent-2)" opacity="0.65"/>',
    orb:    '<rect x="10" y="5" width="12" height="4"/><rect x="6" y="9" width="20" height="14" fill="var(--bc-accent)"/><rect x="10" y="23" width="12" height="4"/><rect x="13" y="13" width="6" height="6" fill="#FFF"/>',
    kanban: '<rect x="5" y="6" width="6" height="20" fill="var(--bc-accent)"/><rect x="13" y="6" width="6" height="14" fill="var(--bc-accent-2)"/><rect x="21" y="6" width="6" height="17" fill="#FFF"/>',
    target: '<rect x="8" y="6" width="16" height="20" fill="var(--bc-accent)" opacity="0.4"/><rect x="11" y="10" width="10" height="12" fill="var(--bc-accent)"/><rect x="14" y="14" width="4" height="4" fill="#FFF"/>',
    chart:  '<rect x="5" y="18" width="5" height="9" fill="var(--bc-accent-2)"/><rect x="13" y="12" width="5" height="15" fill="var(--bc-accent)"/><rect x="21" y="6" width="5" height="21" fill="#FFF"/>',
    shield: '<rect x="7" y="5" width="18" height="4"/><rect x="7" y="9" width="18" height="10" fill="var(--bc-accent)"/><rect x="10" y="19" width="12" height="5" fill="var(--bc-accent)"/><rect x="13" y="24" width="6" height="3"/><rect x="12" y="12" width="8" height="5" fill="#090717"/>',
    bolt:   '<rect x="15" y="4" width="7" height="5"/><rect x="11" y="9" width="7" height="5"/><rect x="7" y="14" width="18" height="5" fill="var(--bc-accent)"/><rect x="13" y="19" width="7" height="5"/><rect x="10" y="24" width="7" height="4"/>'
  };

  function buildIconSvg(name, pack, size, c1, c2) {
    const accent = c1 || 'var(--bc-accent)';
    const accent2 = c2 || 'var(--bc-accent-2)';
    if (pack === '3d-outline') return buildOriginal3dSvg(name, accent, accent2, size);
    if (pack === 'pixel') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="var(--bc-accent-2)" shape-rendering="crispEdges">' + (PIXEL_32[name] || PIXEL_32.layers) + '</svg>';
    }
    const uid = name + '_' + pack + '_' + Math.random().toString(36).slice(2, 6);
    const s = SHAPES_32[name] || SHAPES_32.layers;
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
      const pack = this.getAttribute('pack') || (scope && scope.getAttribute('data-bc-icon')) || '3d-outline';
      const name = this.getAttribute('name') || 'layers';
      const size = Number(this.getAttribute('size') || 21);
      const box = Number(this.getAttribute('box') || 40);
      const c1 = this.getAttribute('accent') || '';
      const c2 = this.getAttribute('accent2') || '';
      const idle = this.hasAttribute('idle') ? ' bc-idle-target' : '';
      this.innerHTML = '<span class="bc-icon-box bc-pack-' + pack + idle + '" style="width:' + box + 'px;height:' + box + 'px;">' + buildIconSvg(name, pack, size, c1, c2) + '</span>';
    }
  }
  if (!customElements.get('bc-icon')) customElements.define('bc-icon', BroCodeIcon);

  function applyEcosystemStyle(styleCfg, appId, targetEl) {
    const el = targetEl || document.body;
    const pal = APP_PALETTES[appId] || APP_PALETTES.studio;
    if (!el || !styleCfg) return;
    el.setAttribute('data-bc-surface', styleCfg.surface || 'velvet');
    el.setAttribute('data-bc-icon', styleCfg.icon_pack || '3d-outline');
    el.setAttribute('data-bc-element', styleCfg.element_skin || 'matte-float');
    el.setAttribute('data-bc-motion', styleCfg.motion || 'spring');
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
    const cacheKey = 'bc_ecosystem_style_v1';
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

  global.BroCodeUI = { version: '1.1.0', APP_PALETTES, DEFAULT_ECOSYSTEM_STYLE, buildIconSvg, applyEcosystemStyle, triggerBurst };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initInteractions(); hydrateConnectedApp(); });
  } else {
    initInteractions(); hydrateConnectedApp();
  }
})(window);
