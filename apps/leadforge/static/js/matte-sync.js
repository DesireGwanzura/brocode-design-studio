/* ============================================================================
   BroCode Intellect — Matte Glass v2 Runtime, 3D-Outline Icons & Logo Loaders
   Powers ONE, GAIA, LeadForge, ApplyOS, FX Engine & BroCode Studio.
   ============================================================================ */
(function () {
  var script = document.currentScript || document.querySelector('script[data-bc-app]');
  var app = (script && script.getAttribute('data-bc-app')) || 'studio';
  var cacheKey = 'bc_matte_theme_v2_' + app;

  // 1. Complete 3D-Outline Expressive SVG Icon Library
  var ICONS = {
    studio: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3.3L27 9.6V22.4L16 28.7L5 22.4V9.6Z" fill="rgba(230,201,135,0.22)"/><path d="M5 14.1V9.6L16 3.3L27 9.6V14.1M5 17.9V22.4L16 28.7L27 22.4V17.9" stroke="#E6C987" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.2 10.6Q7.8 12.2 5 16Q7.8 19.8 12.2 21.4M19.8 10.6Q24.2 12.2 27 16Q24.2 19.8 19.8 21.4M20.3 8.5L17.2 13.9M14.8 18.1L11.7 23.5" stroke="#FAF6E8" stroke-width="1.55" stroke-linecap="round"/><circle cx="16" cy="16" r="1.6" fill="#FAF6E8"/></svg>',
    one: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 5L27 11L16 17L5 11L16 5Z" fill="rgba(196,181,253,0.34)" stroke="#C4B5FD" stroke-width="1.75" stroke-linejoin="round"/><path d="M5 16.5L16 22.5L27 16.5" stroke="#A78BFA" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 21.5L16 27.5L27 21.5" stroke="#E6C987" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gaia: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10.5" fill="rgba(110,231,183,0.26)" stroke="#34D399" stroke-width="1.75"/><ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" stroke-width="1.35"/><circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" stroke-width="1.2"/></svg>',
    leadforge: '<svg viewBox="0 0 32 32" fill="none"><path d="M17.5 4.5C21.5 8.5 23 12.5 23 17C23 21.8 19.6 26.5 16 27.5C12.4 26.5 9 21.8 9 17C9 14.5 9.8 12.2 11.2 10.3C11.6 12.3 13 13.5 14 13.5C14 9.5 15.6 6.5 17.5 4.5Z" fill="rgba(147,197,253,0.3)" stroke="#7AA5FF" stroke-width="1.75" stroke-linejoin="round"/><path d="M16 23.5C17.8 22.8 19 21 19 19C19 17.4 18 16 16.7 15.2C16.3 17 15.2 17.8 14.3 17.8C13.5 18.8 13.2 19.8 13.4 21C13.8 22.4 14.8 23.2 16 23.5Z" fill="rgba(230,201,135,0.52)" stroke="#FAF0CA" stroke-width="1.2"/></svg>',
    applyos: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10.5" fill="rgba(125,211,252,0.26)" stroke="#38BDF8" stroke-width="1.75"/><circle cx="16" cy="16" r="5.5" stroke="#BAE6FD" stroke-width="1.5" stroke-dasharray="2.5 2.5"/><path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5" stroke="#E0F2FE" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fxengine: '<svg viewBox="0 0 32 32" fill="none"><rect x="4.5" y="6.5" width="23" height="19" rx="5.5" fill="rgba(253,230,138,0.24)" stroke="#FBBF24" stroke-width="1.75"/><path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5" stroke="#FEF3C7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22.5" cy="11.5" r="1.8" fill="#FEF3C7"/></svg>',

    home: '<svg viewBox="0 0 32 32" fill="none"><path d="M5.5 15L16 6L26.5 15V25.5C26.5 26.6 25.6 27.5 24.5 27.5H7.5C6.4 27.5 5.5 26.6 5.5 25.5V15Z" fill="rgba(196,181,253,0.22)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.75" stroke-linejoin="round"/><path d="M13 27.5V19.5H19V27.5" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    focus: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10.5" fill="rgba(139,92,246,0.2)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.75"/><circle cx="16" cy="16" r="5.5" stroke="#FFFFFF" stroke-width="1.5" stroke-opacity="0.85"/><circle cx="16" cy="16" r="2" fill="var(--app-accent-2, #C4B5FD)"/></svg>',
    chat: '<svg viewBox="0 0 32 32" fill="none"><path d="M6 8.5C6 6.8 7.3 5.5 9 5.5H23C24.7 5.5 26 6.8 26 8.5V19.5C26 21.2 24.7 22.5 23 22.5H13.5L8 27V22.5H9C7.3 22.5 6 21.2 6 19.5V8.5Z" fill="rgba(139,92,246,0.24)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.75" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.4" fill="#FFF"/><circle cx="16" cy="14" r="1.4" fill="#FFF"/><circle cx="20" cy="14" r="1.4" fill="#FFF"/></svg>',
    people: '<svg viewBox="0 0 32 32" fill="none"><circle cx="13" cy="11.5" r="4" fill="rgba(147,197,253,0.28)" stroke="var(--app-accent-2, #93C5FD)" stroke-width="1.7"/><path d="M5.5 25C5.5 21 8.8 18.5 13 18.5C17.2 18.5 20.5 21 20.5 25" stroke="var(--app-accent-2, #93C5FD)" stroke-width="1.75" stroke-linecap="round"/><circle cx="22" cy="13" r="3" stroke="#FFF" stroke-opacity="0.75" stroke-width="1.5"/><path d="M21 19.2C23.8 19.7 26.5 21.6 26.5 24.8" stroke="#FFF" stroke-opacity="0.75" stroke-width="1.5" stroke-linecap="round"/></svg>',
    projects: '<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="6" width="9" height="19" rx="3" fill="rgba(196,181,253,0.25)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.7"/><rect x="18" y="6" width="9" height="12" rx="3" fill="rgba(255,255,255,0.1)" stroke="#FFF" stroke-opacity="0.85" stroke-width="1.7"/></svg>',
    tasks: '<svg viewBox="0 0 32 32" fill="none"><rect x="5.5" y="5.5" width="21" height="21" rx="6" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.75"/><path d="M11.5 16.2L14.8 19.5L21 12.8" stroke="#ECFDF5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    crm: '<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="9" width="22" height="16.5" rx="4.5" fill="rgba(91,140,255,0.24)" stroke="var(--app-accent-2, #93C5FD)" stroke-width="1.75"/><path d="M12 9V7.5C12 6.1 13.1 5 14.5 5H17.5C18.9 5 20 6.1 20 7.5V9" stroke="#FFF" stroke-width="1.6"/><path d="M5 16H27" stroke="#FFF" stroke-opacity="0.55" stroke-width="1.4"/></svg>',
    docs: '<svg viewBox="0 0 32 32" fill="none"><path d="M8 5.5H19L24.5 11V26.5H8V5.5Z" fill="rgba(196,181,253,0.22)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.75" stroke-linejoin="round"/><path d="M18.5 5.5V11.5H24.5M12 16H20M12 20.5H18" stroke="#FFF" stroke-width="1.5" stroke-linecap="round"/></svg>',
    finance: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10.5" fill="rgba(230,201,135,0.22)" stroke="#E6C987" stroke-width="1.75"/><path d="M16 10.5V21.5M19 13C19 11.8 17.7 11 16 11C14.3 11 13 11.8 13 13C13 14.3 14.3 15 16 15.5C17.7 16 19 16.8 19 18.2C19 19.6 17.7 20.5 16 20.5C14.3 20.5 13 19.6 13 18.2" stroke="#FAF0CA" stroke-width="1.6" stroke-linecap="round"/></svg>',
    calendar: '<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="7" width="22" height="19.5" rx="5" fill="rgba(139,92,246,0.22)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.75"/><path d="M5 13H27M11 4.5V8.5M21 4.5V8.5" stroke="#FFF" stroke-width="1.65" stroke-linecap="round"/><circle cx="12" cy="18.5" r="1.5" fill="var(--app-accent-2, #C4B5FD)"/><circle cx="16.5" cy="18.5" r="1.5" fill="#FFF"/></svg>',
    shield: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 4L26 8V15.5C26 21.8 21.8 26.2 16 28C10.2 26.2 6 21.8 6 15.5V8L16 4Z" fill="rgba(16,185,129,0.22)" stroke="var(--app-accent-2, #6EE7B7)" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="#FFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    billing: '<svg viewBox="0 0 32 32" fill="none"><rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(197,160,89,0.22)" stroke="#E6C987" stroke-width="1.75"/><path d="M4.5 13H27.5M9 19H14" stroke="#FAF0CA" stroke-width="1.65" stroke-linecap="round"/></svg>',
    settings: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="9.5" fill="rgba(255,255,255,0.08)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.7" stroke-dasharray="4 3"/><circle cx="16" cy="16" r="4" fill="rgba(255,255,255,0.16)" stroke="#FFF" stroke-width="1.6"/></svg>',
    owner: '<svg viewBox="0 0 32 32" fill="none"><path d="M5.5 22.5L8 10.5L13.5 15.5L16 8.5L18.5 15.5L24 10.5L26.5 22.5H5.5Z" fill="rgba(230,201,135,0.28)" stroke="#E6C987" stroke-width="1.75" stroke-linejoin="round"/><path d="M6 25.5H26" stroke="#FAF0CA" stroke-width="1.7" stroke-linecap="round"/></svg>',
    journeys: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10.5" fill="rgba(16,185,129,0.2)" stroke="#6EE7B7" stroke-width="1.75"/><path d="M20.5 11.5L18 18L11.5 20.5L14 14L20.5 11.5Z" fill="rgba(236,253,245,0.35)" stroke="#ECFDF5" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    incidents: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 5.5L27 24.5H5L16 5.5Z" fill="rgba(248,113,113,0.25)" stroke="#FCA5A5" stroke-width="1.75" stroke-linejoin="round"/><path d="M16 12.5V18" stroke="#FFF" stroke-width="1.9" stroke-linecap="round"/><circle cx="16" cy="21.5" r="1.2" fill="#FFF"/></svg>',
    sources: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="3" fill="#6EE7B7"/><path d="M11.5 11.5A6.5 6.5 0 0 0 11.5 20.5M20.5 11.5A6.5 6.5 0 0 1 20.5 20.5M8 8A11.3 11.3 0 0 0 8 24M24 8A11.3 11.3 0 0 1 24 24" stroke="#34D399" stroke-width="1.7" stroke-linecap="round"/></svg>',
    webhooks: '<svg viewBox="0 0 32 32" fill="none"><path d="M13 19L19 13M10.5 15.5L8.5 17.5A4.2 4.2 0 1 0 14.5 23.5L16.5 21.5M21.5 16.5L23.5 14.5A4.2 4.2 0 1 0 17.5 8.5L15.5 10.5" stroke="var(--app-accent-2, #6EE7B7)" stroke-width="1.8" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 32 32" fill="none"><circle cx="14.5" cy="14.5" r="7.5" fill="rgba(255,255,255,0.09)" stroke="var(--app-accent-2, #93C5FD)" stroke-width="1.75"/><path d="M20.2 20.2L26 26" stroke="#FFF" stroke-width="2" stroke-linecap="round"/></svg>',
    dashboard: '<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="5" width="9.5" height="12" rx="3" fill="rgba(91,140,255,0.28)" stroke="var(--app-accent-2, #93C5FD)" stroke-width="1.7"/><rect x="17.5" y="5" width="9.5" height="8" rx="3" fill="rgba(255,255,255,0.1)" stroke="#FFF" stroke-opacity="0.82" stroke-width="1.7"/><rect x="17.5" y="16" width="9.5" height="11" rx="3" fill="rgba(91,140,255,0.2)" stroke="var(--app-accent-2, #93C5FD)" stroke-width="1.7"/><rect x="5" y="20" width="9.5" height="7" rx="3" fill="rgba(255,255,255,0.08)" stroke="#FFF" stroke-opacity="0.7" stroke-width="1.7"/></svg>',
    email: '<svg viewBox="0 0 32 32" fill="none"><rect x="4.5" y="7" width="23" height="18" rx="4.5" fill="rgba(91,140,255,0.24)" stroke="var(--app-accent-2, #93C5FD)" stroke-width="1.75"/><path d="M6.5 9.5L16 17L25.5 9.5" stroke="#FFF" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    folder: '<svg viewBox="0 0 32 32" fill="none"><path d="M4.5 9.5C4.5 7.8 5.8 6.5 7.5 6.5H13L15.5 9.5H24.5C26.2 9.5 27.5 10.8 27.5 12.5V22.5C27.5 24.2 26.2 25.5 24.5 25.5H7.5C5.8 25.5 4.5 24.2 4.5 22.5V9.5Z" fill="rgba(56,189,248,0.24)" stroke="var(--app-accent-2, #BAE6FD)" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(230,201,135,0.28)" stroke="var(--app-accent-2, #E6C987)" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    globe: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10.5" fill="rgba(56,189,248,0.22)" stroke="var(--app-accent-2, #BAE6FD)" stroke-width="1.75"/><ellipse cx="16" cy="16" rx="4.8" ry="10.5" stroke="#FFF" stroke-opacity="0.72" stroke-width="1.4"/><path d="M5.8 16H26.2" stroke="#FFF" stroke-opacity="0.72" stroke-width="1.4"/></svg>',
    database: '<svg viewBox="0 0 32 32" fill="none"><ellipse cx="16" cy="8.5" rx="9.5" ry="3.8" fill="rgba(56,189,248,0.28)" stroke="var(--app-accent-2, #BAE6FD)" stroke-width="1.7"/><path d="M6.5 8.5V23.5C6.5 25.6 10.7 27.3 16 27.3C21.3 27.3 25.5 25.6 25.5 23.5V8.5M6.5 16C6.5 18.1 10.7 19.8 16 19.8C21.3 19.8 25.5 18.1 25.5 16" stroke="var(--app-accent-2, #BAE6FD)" stroke-width="1.7"/></svg>',
    award: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="12.5" r="7" fill="rgba(56,189,248,0.24)" stroke="var(--app-accent-2, #BAE6FD)" stroke-width="1.75"/><path d="M12.5 18.5L10.5 27L16 24L21.5 27L19.5 18.5" stroke="#FFF" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    markets: '<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="13" width="4.5" height="10" rx="1.5" fill="rgba(253,230,138,0.32)" stroke="#FDE68A" stroke-width="1.5"/><path d="M8.25 9V13M8.25 23V26" stroke="#FDE68A" stroke-width="1.5" stroke-linecap="round"/><rect x="14" y="9" width="4.5" height="12" rx="1.5" fill="rgba(245,158,11,0.34)" stroke="#FBBF24" stroke-width="1.5"/><path d="M16.25 6V9M16.25 21V25" stroke="#FBBF24" stroke-width="1.5" stroke-linecap="round"/><rect x="22" y="11" width="4.5" height="9" rx="1.5" fill="rgba(16,185,129,0.28)" stroke="#6EE7B7" stroke-width="1.5"/></svg>',
    pulse: '<svg viewBox="0 0 32 32" fill="none"><rect x="4.5" y="6.5" width="23" height="19" rx="5.5" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" stroke-width="1.7"/><path d="M7.5 16.5H11.5L14 11L17.5 21.5L20 15.5H24.5" stroke="#FEF3C7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    user: '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="11.5" r="4.8" fill="rgba(196,181,253,0.26)" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.75"/><path d="M7.5 25.5C7.5 21.2 11.2 18.5 16 18.5C20.8 18.5 24.5 21.2 24.5 25.5" stroke="var(--app-accent-2, #C4B5FD)" stroke-width="1.75" stroke-linecap="round"/></svg>',
    bolt: '<svg viewBox="0 0 32 32" fill="none"><path d="M17.5 4L7.5 17.5H15.5L14 28L24.5 14.5H16.5L17.5 4Z" fill="rgba(230,201,135,0.28)" stroke="#E6C987" stroke-width="1.7" stroke-linejoin="round"/></svg>'
  };

  var EMOJI_MAP = {
    '🏠': 'home', '🎯': 'focus', '💬': 'chat', '👥': 'people', '📋': 'projects',
    '✅': 'tasks', '🤝': 'crm', '📝': 'docs', '💸': 'finance', '📅': 'calendar',
    '🛡️': 'shield', '💳': 'billing', '⚙️': 'settings', '⚙︎': 'settings', '👑': 'owner',
    '◎': 'gaia', '🧭': 'journeys', '🚨': 'incidents', '📡': 'sources', '🪝': 'webhooks',
    '🔎': 'search', '📘': 'docs', '👤': 'user', '📊': 'dashboard', '📬': 'email',
    '✨': 'spark', '✉️': 'email', '🔌': 'webhooks', '🌐': 'globe', '🔗': 'webhooks',
    '🧾': 'finance', '🏢': 'crm', '⚡': 'bolt', '🧠': 'spark', '🎟️': 'spark'
  };

  var VIEW_MAP = {
    'pipeline': 'dashboard', 'drive': 'folder', 'composer': 'email', 'profile': 'user',
    'certs': 'award', 'storage': 'database', 'recruiter-vacancies': 'crm',
    'recruiter-matches': 'people', 'drive-permissions': 'shield',
    'command': 'dashboard', 'markets': 'markets', 'intelligence': 'globe',
    'strategies': 'pulse', 'portfolio': 'finance', 'ops': 'shield'
  };

  // 2. Signature Logo Preloader SVG Markup per App
  function loaderSvg(appId) {
    if (appId === 'gaia') {
      return '<svg width="68" height="68" viewBox="0 0 64 64" fill="none">' +
        '<defs><radialGradient id="bcGLoad" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#6EE7B7" stop-opacity="0.52"/><stop offset="100%" stop-color="#10B981" stop-opacity="0.08"/></radialGradient></defs>' +
        '<circle cx="32" cy="32" r="20" fill="url(#bcGLoad)" stroke="#34D399" stroke-width="2.2"/>' +
        '<g class="bc-anim-gaia-ring"><ellipse cx="32" cy="32" rx="20" ry="8.5" stroke="#A7F3D0" stroke-width="2.2"/><circle cx="52" cy="32" r="2.2" fill="#ECFDF5"/></g>' +
        '<circle class="bc-anim-gaia-core" cx="32" cy="32" r="5.5" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>' +
        '</svg>';
    }
    if (appId === 'leadforge') {
      return '<svg width="68" height="68" viewBox="0 0 64 64" fill="none">' +
        '<defs><linearGradient id="bcLFLoad" x1="18" y1="10" x2="46" y2="54" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#93C5FD" stop-opacity="0.58"/><stop offset="100%" stop-color="#5B8CFF" stop-opacity="0.18"/></linearGradient></defs>' +
        '<path class="bc-anim-lf-outer" d="M35 10C43 18 46 26 46 34.5C46 44 39.2 52.8 32 54.8C24.8 52.8 18 44 18 34.5C18 29.2 19.8 24.6 22.8 20.8C23.6 24.8 26.2 27.2 28.2 27.2C28.2 19.6 31.2 14 35 10Z" fill="url(#bcLFLoad)" stroke="#7AA5FF" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path class="bc-anim-lf-inner" d="M32 47.5C35.8 46 38.4 42.4 38.4 38.2C38.4 34.8 36.2 31.8 33.4 30.2C32.6 33.8 30.4 35.6 28.6 35.6C26.8 37.6 26.2 39.8 26.7 42.4C27.5 45.2 29.6 46.8 32 47.5Z" fill="rgba(230,201,135,0.72)" stroke="#FAF0CA" stroke-width="2" stroke-linejoin="round"/>' +
        '</svg>';
    }
    if (appId === 'applyos') {
      return '<svg width="68" height="68" viewBox="0 0 64 64" fill="none">' +
        '<defs><linearGradient id="bcAppLoad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.45"/><stop offset="100%" stop-color="#6366F1" stop-opacity="0.14"/></linearGradient></defs>' +
        '<circle cx="32" cy="32" r="17" fill="url(#bcAppLoad)" stroke="#38BDF8" stroke-width="2.2"/>' +
        '<ellipse cx="32" cy="32" rx="7.5" ry="17" stroke="#BAE6FD" stroke-opacity="0.45" stroke-width="1.4"/>' +
        '<path d="M15 32H49" stroke="#BAE6FD" stroke-opacity="0.45" stroke-width="1.4"/>' +
        '<circle class="bc-anim-apply-ring" cx="32" cy="32" r="10.5" stroke="#BAE6FD" stroke-width="1.7" stroke-dasharray="3.5 3.5"/>' +
        '<g class="bc-anim-apply-orbit"><path d="M32 7.5L39 11.5L32 15.5L34 11.5L32 7.5Z" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.2" stroke-linejoin="round"/><path d="M22 10.5A22.5 22.5 0 0 1 35 9.7" stroke="#7DD3FC" stroke-width="1.8" stroke-linecap="round"/></g>' +
        '</svg>';
    }
    if (appId === 'fxengine') {
      return '<svg width="68" height="68" viewBox="0 0 64 64" fill="none">' +
        '<defs><linearGradient id="bcFxLoad" x1="10" y1="14" x2="54" y2="50" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FDE68A" stop-opacity="0.38"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0.1"/></linearGradient></defs>' +
        '<rect x="9" y="13" width="46" height="38" rx="10" fill="url(#bcFxLoad)" stroke="#FBBF24" stroke-width="2.2"/>' +
        '<path class="bc-anim-fx-line" d="M16 42L24 35L31 37L40 27L46 21" stroke="#FEF3C7" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<g class="bc-anim-fx-shoot"><path d="M39 21H47V29" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="47" cy="21" r="2.6" fill="#FEF3C7"/></g>' +
        '</svg>';
    }
    if (appId === 'one') {
      return '<svg width="68" height="68" viewBox="0 0 64 64" fill="none">' +
        '<defs><linearGradient id="bcOneLoad" x1="12" y1="14" x2="52" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#C4B5FD" stop-opacity="0.52"/><stop offset="100%" stop-color="#8B5CF6" stop-opacity="0.16"/></linearGradient></defs>' +
        '<g class="bc-anim-one-out"><path d="M13 42L32 52L51 42" stroke="#E6C987" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<g class="bc-anim-one-s2"><path d="M13 33L32 43L51 33" stroke="#A78BFA" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<g class="bc-anim-one-s1"><path d="M32 14L51 24L32 34L13 24L32 14Z" fill="url(#bcOneLoad)" stroke="#C4B5FD" stroke-width="2.3" stroke-linejoin="round"/></g>' +
        '<g class="bc-anim-one-in"><path d="M32 14L51 24L32 34L13 24L32 14Z" fill="rgba(221,214,254,0.34)" stroke="#EDE9FE" stroke-width="2.2" stroke-linejoin="round"/></g>' +
        '</svg>';
    }
    return '<svg width="68" height="68" viewBox="0 0 32 32" fill="none" class="bc-anim-studio-hex">' +
      '<path d="M16 3.3L27 9.6V22.4L16 28.7L5 22.4V9.6Z" fill="rgba(230,201,135,0.22)"/>' +
      '<path d="M5 14.1V9.6L16 3.3L27 9.6V14.1M5 17.9V22.4L16 28.7L27 22.4V17.9" stroke="#E6C987" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M12.2 10.6Q7.8 12.2 5 16Q7.8 19.8 12.2 21.4M19.8 10.6Q24.2 12.2 27 16Q24.2 19.8 19.8 21.4M20.3 8.5L17.2 13.9M14.8 18.1L11.7 23.5" stroke="#FAF6E8" stroke-width="1.55" stroke-linecap="round"/>' +
      '<circle cx="16" cy="16" r="1.5" fill="#FAF6E8"/></svg>';
  }

  var APP_LABELS = {
    one: ['ONE Workspace', 'Syncing folders & workspace'],
    gaia: ['GAIA Oversight', 'Calibrating telemetry lens'],
    leadforge: ['LeadForge CRM', 'Igniting revenue pipeline'],
    applyos: ['ApplyOS + HCE', 'Orbiting talent matches'],
    fxengine: ['FX Engine', 'Initializing 12-gate terminal'],
    studio: ['BroCode Intellect', 'Loading Matte Glass UI']
  };

  // Expose public API for React/SPA boot screens
  window.BroCodeIcons = ICONS;
  window.BroCodeLoader = {
    svg: loaderSvg,
    show: function (label) {
      if (document.getElementById('bc-loader-overlay')) return;
      var pair = APP_LABELS[app] || APP_LABELS.studio;
      var ov = document.createElement('div');
      ov.id = 'bc-loader-overlay';
      ov.innerHTML =
        '<div class="bc-boot-stage">' +
        '<div class="bc-loader-frame">' + loaderSvg(app) + '</div>' +
        '<div class="bc-loader-label">' + (label || pair[0]) + '</div>' +
        '<div class="bc-loader-sub">' + pair[1] + '</div>' +
        '</div>';
      document.body.appendChild(ov);
    },
    hide: function () {
      var ov = document.getElementById('bc-loader-overlay');
      if (!ov) return;
      ov.classList.add('bc-loader-done');
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 520);
    }
  };

  // 3. Upgrade Emoji & Legacy Flat Nav Icons Across Every Page
  function makeIconSpan(key, sizeClass) {
    var svg = ICONS[key] || ICONS[app] || ICONS.spark;
    return '<span class="bc-icon-3d ' + (sizeClass || '') + '" aria-hidden="true">' + svg + '</span>';
  }

  function upgradeIcons(root) {
    var scope = root || document;
    // A. Emoji spans in ONE, GAIA, LeadForge, Auth highlights, mobile bars
    var candidates = scope.querySelectorAll('.nav-ico, .one-nav-ico, .g-nav-ico, .k-auth-hl-ico, .mob-nav a > span:first-child, .one-nav > span:first-child, .g-nav > span:first-child, .topbar-search > span:first-child');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.getAttribute('data-bc-upgraded') === '1') continue;
      var txt = (el.textContent || '').trim();
      if (EMOJI_MAP[txt]) {
        el.setAttribute('data-bc-upgraded', '1');
        var isMob = !!el.closest('.mob-nav');
        el.innerHTML = makeIconSpan(EMOJI_MAP[txt], isMob ? 'bc-icon-sm' : '');
      }
    }
    // B. Flat stroke SVGs in ApplyOS & FX Engine nav items
    var navBtns = scope.querySelectorAll('.sidebar-nav .nav-item[data-view]');
    for (var j = 0; j < navBtns.length; j++) {
      var btn = navBtns[j];
      if (btn.getAttribute('data-bc-upgraded') === '1') continue;
      var view = btn.getAttribute('data-view');
      var key = VIEW_MAP[view];
      var oldSvg = btn.querySelector(':scope > svg');
      if (key && oldSvg) {
        btn.setAttribute('data-bc-upgraded', '1');
        var wrap = document.createElement('span');
        wrap.className = 'bc-icon-3d';
        wrap.setAttribute('aria-hidden', 'true');
        wrap.innerHTML = ICONS[key];
        oldSvg.replaceWith(wrap);
      }
    }
  }

  // 4. Inject Matte Grain + Ambient Orbs + Pointer Aura
  function injectAtmosphere() {
    if (!document.body || document.querySelector('.bc-matte-grain')) return;
    var g = document.createElement('div'); g.className = 'bc-matte-grain';
    var o1 = document.createElement('div'); o1.className = 'bc-ambient-orb bc-ambient-orb-1';
    var o2 = document.createElement('div'); o2.className = 'bc-ambient-orb bc-ambient-orb-2';
    document.body.prepend(o2);
    document.body.prepend(o1);
    document.body.prepend(g);
  }

  document.addEventListener('pointermove', function (e) {
    var t = e.target && e.target.closest && e.target.closest('.k-card, .g-panel, .card, .panel, .stat-card, .metric-card, .matte-glass');
    if (!t) return;
    var r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  // 5. GAIA Live Theme Sync
  function apply(s) {
    if (!s || !s.surface) return;
    var root = document.documentElement;
    root.setAttribute('data-bc-surface', s.surface || 'velvet');
    root.setAttribute('data-bc-finish', s.finish || 'satin');
    root.setAttribute('data-bc-glow', s.glow || 'on');
    root.setAttribute('data-bc-element', s.element_skin || 'matte-float');
    root.setAttribute('data-bc-motion', s.motion || 'spring');
    root.setAttribute('data-bc-icon', s.icon_pack || '3d-outline-signature');
  }
  try {
    var cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (cached) apply(cached);
  } catch (_) {}

  async function sync() {
    var email = '';
    var probes = ['/api/auth/me', '/api/status', '/api/v1/auth/me'];
    for (var i = 0; i < probes.length; i++) {
      try {
        var r = await fetch(probes[i], { credentials: 'include' });
        if (!r.ok) continue;
        var d = await r.json();
        email = (d && (d.email || (d.user && d.user.email) || (d.me && d.me.email))) || '';
        if (email) break;
      } catch (_) {}
    }
    try {
      var q = 'app=' + encodeURIComponent(app) + (email ? '&email=' + encodeURIComponent(email) : '');
      var res = await fetch('https://brocode-gaia.pages.dev/api/v1/design-studio/resolve?' + q, { cache: 'no-store' });
      if (!res.ok) return;
      var payload = await res.json();
      if (payload && payload.eligible && payload.style) {
        apply(payload.style);
        try { localStorage.setItem(cacheKey, JSON.stringify(payload.style)); } catch (_) {}
      } else {
        try { localStorage.removeItem(cacheKey); } catch (_) {}
      }
    } catch (_) {}
  }

  function boot() {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('data-k-theme', 'dark');
    injectAtmosphere();
    window.BroCodeLoader.show();
    upgradeIcons(document);

    var obsTimer = null;
    var observer = new MutationObserver(function () {
      clearTimeout(obsTimer);
      obsTimer = setTimeout(function () { upgradeIcons(document); }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    var hideDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 1250;
    setTimeout(function () { window.BroCodeLoader.hide(); }, hideDelay);
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
