/* ============================================================================
   BroCode Design Studio — Complete Runtime, 3D-Outline Icon Engine & Chart Kit (v2.2.0)
   Served centrally from https://brocode-design-studio.pages.dev/sdk/v2/brocode-studio.js
   Provides:
     - <bc-icon>, [data-bc-icon] (44 bespoke 3D-outline SVGs)
     - [data-bc-boot] (5 branded animated app boot loaders)
     - <bc-score-ring> / BroCodeStudio.scoreRing(value, opts)
     - <bc-hce-radar>  / BroCodeStudio.hceRadar(weights, opts)
     - <bc-area-chart> / BroCodeStudio.areaChart(opts)
     - <bc-funnel>     / BroCodeStudio.funnel(stages)
     - <bc-gate-gauge> / BroCodeStudio.gateGauge(passed, total)
     - <bc-candlesticks> & <bc-monte-carlo>
   ============================================================================ */
(function () {
  if (window.__BC_STUDIO_V22_LOADED__) return;
  window.__BC_STUDIO_V22_LOADED__ = true;

  var scriptEl = document.currentScript || document.querySelector('script[data-bc-app]');
  var rawApp = (scriptEl && scriptEl.getAttribute('data-bc-app')) || document.documentElement.getAttribute('data-bc-app') || 'one';
  var appId = rawApp === 'fxengine' ? 'fx-engine' : rawApp;
  document.documentElement.setAttribute('data-bc-app', appId);

  try {
    var savedFinish = localStorage.getItem('bc_studio_finish');
    if (savedFinish === 'deep-matte') document.documentElement.setAttribute('data-bc-finish', 'deep-matte');
    var savedGlow = localStorage.getItem('bc_studio_glow');
    if (savedGlow === 'off') document.documentElement.setAttribute('data-bc-glow', 'off');
  } catch (e) {}

  var APP_ACCENTS = {
    studio: { primary: '#C5A059', secondary: '#E6C987' },
    one: { primary: '#8B5CF6', secondary: '#C4B5FD' },
    gaia: { primary: '#10B981', secondary: '#6EE7B7' },
    leadforge: { primary: '#5B8CFF', secondary: '#93C5FD' },
    applyos: { primary: '#38BDF8', secondary: '#BAE6FD' },
    'fx-engine': { primary: '#F59E0B', secondary: '#FDE68A' },
    kulalend: { primary: '#14B8A6', secondary: '#5EEAD4' }
  };

  var ICONS = {
    studio: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><polygon points="16,3.5 26.8,9.8 26.8,22.2 16,28.5 5.2,22.2 5.2,9.8" fill="rgba(197,160,89,0.20)" stroke="#E6C987" stroke-width="1.75" stroke-linejoin="round"/><path d="M8.5 16C11.2 12.2 13.5 10.8 16 10.8C18.5 10.8 20.8 12.2 23.5 16C20.8 19.8 18.5 21.2 16 21.2C13.5 21.2 11.2 19.8 8.5 16Z" stroke="#FAF0CA" stroke-width="1.45"/><circle cx="16" cy="16" r="2.4" fill="#E6C987"/></svg>',
    gaia: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(16,185,129,0.24)" stroke="#34D399" stroke-width="1.75"/><ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" stroke-width="1.35"/><circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" stroke-width="1.2"/></svg>',
    one: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5L27 11L16 17L5 11L16 5Z" fill="rgba(196,181,253,0.34)" stroke="#C4B5FD" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 16.5L16 22.5L27 16.5" stroke="#A78BFA" stroke-width="1.7" stroke-linecap="round"/><path d="M5 21.5L16 27.5L27 21.5" stroke="#E6C987" stroke-width="1.6" stroke-linecap="round"/></svg>',
    leadforge: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M17.5 4.5C21.5 8.5 23 12.5 23 17C23 21.8 19.6 26.5 16 27.5C12.4 26.5 9 21.8 9 17C9 14.5 9.8 12.2 11.2 10.3C11.6 12.3 13 13.5 14 13.5C14 9.5 15.6 6.5 17.5 4.5Z" fill="rgba(91,140,255,0.28)" stroke="#93C5FD" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 23.5C17.8 22.8 19 21 19 19C19 17.4 18 16 16.7 15.2C16.3 17 15.2 17.8 14.3 17.8C13.5 18.8 13.2 19.8 13.4 21C13.8 22.4 14.8 23.2 16 23.5Z" fill="rgba(245,158,11,0.62)" stroke="#FDE68A" stroke-width="1.2"/></svg>',
    applyos: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(56,189,248,0.25)" stroke="#38BDF8" stroke-width="1.75"/><circle cx="16" cy="16" r="5.5" stroke="#BAE6FD" stroke-width="1.4" stroke-dasharray="2.5 2.5"/><path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5" stroke="#E0F2FE" stroke-width="1.65" stroke-linecap="round"/></svg>',
    fxengine: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="6.5" width="23" height="19" rx="5.5" fill="rgba(245,158,11,0.22)" stroke="#FBBF24" stroke-width="1.75"/><path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5" stroke="#FEF3C7" stroke-width="1.75" stroke-linecap="round"/><circle cx="22.5" cy="11.5" r="1.7" fill="#FEF3C7"/></svg>',
    'fx-engine': '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="6.5" width="23" height="19" rx="5.5" fill="rgba(245,158,11,0.22)" stroke="#FBBF24" stroke-width="1.75"/><path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5" stroke="#FEF3C7" stroke-width="1.75" stroke-linecap="round"/><circle cx="22.5" cy="11.5" r="1.7" fill="#FEF3C7"/></svg>',
    kulalend: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 3.5L26.5 7.5V15.5C26.5 22.2 22 26.8 16 28.8C10 26.8 5.5 22.2 5.5 15.5V7.5L16 3.5Z" fill="rgba(20,184,166,0.24)" stroke="#5EEAD4" stroke-width="1.75" stroke-linejoin="round"/><path d="M12 20.5V11.5M12 16.5L18 11.5M14.8 14.2L20 20.5" stroke="#F3D99B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19.5" cy="10.5" r="1.6" fill="#F3D99B"/></svg>',

    calls: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9.5 6.5H13L14.8 11.2L12.4 13C13.6 15.6 16.4 18.4 19 19.6L20.8 17.2L25.5 19V22.5C25.5 24.2 24.1 25.5 22.4 25.4C13.6 24.8 7.2 18.4 6.6 9.6C6.5 7.9 7.8 6.5 9.5 6.5Z" fill="rgba(16,185,129,0.24)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M19.5 7.5A5.5 5.5 0 0 1 24.5 12.5M19.5 11A2.2 2.2 0 0 1 21.5 13" stroke="#A7F3D0" stroke-width="1.6" stroke-linecap="round"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9.5 6.5H13L14.8 11.2L12.4 13C13.6 15.6 16.4 18.4 19 19.6L20.8 17.2L25.5 19V22.5C25.5 24.2 24.1 25.5 22.4 25.4C13.6 24.8 7.2 18.4 6.6 9.6C6.5 7.9 7.8 6.5 9.5 6.5Z" fill="rgba(16,185,129,0.24)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M19.5 7.5A5.5 5.5 0 0 1 24.5 12.5M19.5 11A2.2 2.2 0 0 1 21.5 13" stroke="#A7F3D0" stroke-width="1.6" stroke-linecap="round"/></svg>',
    video: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="9" width="15.5" height="14" rx="4" fill="rgba(139,92,246,0.26)" stroke="#C4B5FD" stroke-width="1.75"/><path d="M20 13.5L27 9.8V22.2L20 18.5V13.5Z" fill="rgba(56,189,248,0.26)" stroke="#7DD3FC" stroke-width="1.7" stroke-linejoin="round"/><circle cx="10" cy="14" r="1.6" fill="#F5F3FF"/></svg>',
    notifications: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5.5C11.8 5.5 9 8.6 9 13V17.5L6.8 20.5C6.4 21.1 6.8 22 7.6 22H24.4C25.2 22 25.6 21.1 25.2 20.5L23 17.5V13C23 8.6 20.2 5.5 16 5.5Z" fill="rgba(245,158,11,0.24)" stroke="#FDE68A" stroke-width="1.75" stroke-linejoin="round"/><path d="M13.2 22.5C13.6 24.4 14.7 25.6 16 25.6C17.3 25.6 18.4 24.4 18.8 22.5" stroke="#FBBF24" stroke-width="1.75" stroke-linecap="round"/></svg>',
    bell: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5.5C11.8 5.5 9 8.6 9 13V17.5L6.8 20.5C6.4 21.1 6.8 22 7.6 22H24.4C25.2 22 25.6 21.1 25.2 20.5L23 17.5V13C23 8.6 20.2 5.5 16 5.5Z" fill="rgba(245,158,11,0.24)" stroke="#FDE68A" stroke-width="1.75" stroke-linejoin="round"/><path d="M13.2 22.5C13.6 24.4 14.7 25.6 16 25.6C17.3 25.6 18.4 24.4 18.8 22.5" stroke="#FBBF24" stroke-width="1.75" stroke-linecap="round"/></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M23.8 19.6A9.5 9.5 0 0 1 12.4 8.2A9.5 9.5 0 1 0 23.8 19.6Z" fill="rgba(139,92,246,0.28)" stroke="#C4B5FD" stroke-width="1.75" stroke-linejoin="round"/><path d="M22 7.5V11.5M20 9.5H24" stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round"/></svg>',
    sun: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="5.5" fill="rgba(245,158,11,0.28)" stroke="#FDE68A" stroke-width="1.75"/><path d="M16 5V8M16 24V27M5 16H8M24 16H27M8.3 8.3L10.4 10.4M21.6 21.6L23.7 23.7M23.7 8.3L21.6 10.4M10.4 21.6L8.3 23.7" stroke="#FBBF24" stroke-width="1.7" stroke-linecap="round"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="14.5" cy="14.5" r="7.5" fill="rgba(255,255,255,0.08)" stroke="#CBD5E1" stroke-width="1.8"/><path d="M20.2 20.2L26 26" stroke="#F1F5F9" stroke-width="2" stroke-linecap="round"/></svg>',
    logout: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M13 6.5H8.5C7.1 6.5 6 7.6 6 9V23C6 24.4 7.1 25.5 8.5 25.5H13" stroke="#FCA5A5" stroke-width="1.75" stroke-linecap="round"/><path d="M18.5 11L24.5 16L18.5 21M24 16H12" stroke="#F87171" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></svg>',

    overview: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(16,185,129,0.24)" stroke="#34D399" stroke-width="1.75"/><ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" stroke-width="1.35"/><circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" stroke-width="1.2"/></svg>',
    journeys: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" stroke-width="1.75"/><path d="M21 11L18.2 18.2L11 21L13.8 13.8L21 11Z" fill="rgba(224,242,254,0.34)" stroke="#E0F2FE" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    incidents: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5.5L27 24.5H5L16 5.5Z" fill="rgba(248,113,113,0.26)" stroke="#FCA5A5" stroke-width="1.75" stroke-linejoin="round"/><path d="M16 12.5V18" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/><circle cx="16" cy="21.5" r="1.3" fill="#FFFFFF"/></svg>',
    rules: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="9.5" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" stroke-width="1.75" stroke-dasharray="4 3"/><circle cx="16" cy="16" r="4" fill="rgba(254,243,199,0.28)" stroke="#FEF3C7" stroke-width="1.6"/></svg>',
    sources: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="3" fill="#6EE7B7"/><path d="M11.5 11.5A6.5 6.5 0 0 0 11.5 20.5M20.5 11.5A6.5 6.5 0 0 1 20.5 20.5M8 8A11.3 11.3 0 0 0 8 24M24 8A11.3 11.3 0 0 1 24 24" stroke="#34D399" stroke-width="1.7" stroke-linecap="round"/></svg>',
    webhooks: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M13 19L19 13M10.5 15.5L8.5 17.5A4.2 4.2 0 1 0 14.5 23.5L16.5 21.5M21.5 16.5L23.5 14.5A4.2 4.2 0 1 0 17.5 8.5L15.5 10.5" stroke="#C4B5FD" stroke-width="1.8" stroke-linecap="round"/></svg>',
    explorer: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="14.5" cy="14.5" r="7.5" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.75"/><path d="M20.2 20.2L26 26" stroke="#ECFDF5" stroke-width="2" stroke-linecap="round"/></svg>',
    brain: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(16,185,129,0.24)" stroke="#6EE7B7" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    bolt: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M17.5 4.5L7.5 17.5H15.5L14 27.5L24.5 14.5H16.5L17.5 4.5Z" fill="rgba(245,158,11,0.28)" stroke="#FDE68A" stroke-width="1.7" stroke-linejoin="round"/></svg>',

    home: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 14.5L16 6L26 14.5V25.5H19.5V19H12.5V25.5H6V14.5Z" fill="rgba(139,92,246,0.24)" stroke="#C4B5FD" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    focus: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="rgba(139,92,246,0.22)" stroke="#C4B5FD" stroke-width="1.75"/><circle cx="16" cy="16" r="5" stroke="#DDD6FE" stroke-width="1.5"/><circle cx="16" cy="16" r="2" fill="#F5F3FF"/></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 8.5C6 6.8 7.3 5.5 9 5.5H23C24.7 5.5 26 6.8 26 8.5V19.5C26 21.2 24.7 22.5 23 22.5H13.5L8 27V22.5H9C7.3 22.5 6 21.2 6 19.5V8.5Z" fill="rgba(139,92,246,0.26)" stroke="#C4B5FD" stroke-width="1.75" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.4" fill="#FFF"/><circle cx="16" cy="14" r="1.4" fill="#FFF"/><circle cx="20" cy="14" r="1.4" fill="#FFF"/></svg>',
    people: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="12.5" cy="11.5" r="4" fill="rgba(196,181,253,0.28)" stroke="#C4B5FD" stroke-width="1.7"/><circle cx="21.5" cy="13" r="3" stroke="#A78BFA" stroke-width="1.6"/><path d="M5.5 25C5.5 21 8.5 18.5 12.5 18.5C16.5 18.5 19.5 21 19.5 25M20 19.5C23 19.8 25.5 21.8 26 25" stroke="#C4B5FD" stroke-width="1.7" stroke-linecap="round"/></svg>',
    projects: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="5" y="6" width="6.5" height="20" rx="2.2" fill="rgba(139,92,246,0.28)" stroke="#C4B5FD" stroke-width="1.6"/><rect x="13" y="6" width="6.5" height="14" rx="2.2" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" stroke-width="1.6"/><rect x="21" y="6" width="6.5" height="17" rx="2.2" fill="rgba(230,201,135,0.22)" stroke="#E6C987" stroke-width="1.6"/></svg>',
    tasks: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="5.5" y="5.5" width="21" height="21" rx="5.5" fill="rgba(16,185,129,0.2)" stroke="#6EE7B7" stroke-width="1.75"/><path d="M11 16.5L14.5 20L21.5 12.5" stroke="#ECFDF5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    crm: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 15L11.5 9.5L16 13.5L20.5 9.5L26 15L16 24.5L6 15Z" fill="rgba(139,92,246,0.24)" stroke="#C4B5FD" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    docs: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M8 5.5H19L24.5 11V26.5H8V5.5Z" fill="rgba(139,92,246,0.24)" stroke="#C4B5FD" stroke-width="1.75" stroke-linejoin="round"/><path d="M18.5 5.5V11.5H24.5M12 16H20M12 20.5H18" stroke="#F5F3FF" stroke-width="1.5" stroke-linecap="round"/></svg>',
    finance: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(230,201,135,0.22)" stroke="#E6C987" stroke-width="1.75"/><circle cx="16" cy="16" r="3.5" stroke="#FAF0CA" stroke-width="1.6"/></svg>',
    calendar: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="5" y="7.5" width="22" height="19" rx="4.5" fill="rgba(139,92,246,0.22)" stroke="#C4B5FD" stroke-width="1.75"/><path d="M5 13H27M11 4.5V9M21 4.5V9" stroke="#DDD6FE" stroke-width="1.7" stroke-linecap="round"/></svg>',
    insights: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L25.5 8.5V15.5C25.5 21.5 21.5 25.8 16 27.5C10.5 25.8 6.5 21.5 6.5 15.5V8.5L16 4.5Z" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="#ECFDF5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    billing: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(197,160,89,0.24)" stroke="#E6C987" stroke-width="1.75"/><path d="M4.5 13H27.5M9 19H14" stroke="#FAF0CA" stroke-width="1.65" stroke-linecap="round"/></svg>',
    settings: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="9.5" fill="rgba(139,92,246,0.2)" stroke="#C4B5FD" stroke-width="1.75" stroke-dasharray="4 3"/><circle cx="16" cy="16" r="4" fill="rgba(245,243,255,0.28)" stroke="#F5F3FF" stroke-width="1.6"/></svg>',
    owner: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5.5 22.5L8 10.5L13.5 15.5L16 8.5L18.5 15.5L24 10.5L26.5 22.5H5.5Z" fill="rgba(230,201,135,0.28)" stroke="#E6C987" stroke-width="1.75" stroke-linejoin="round"/><path d="M6 25.5H26" stroke="#FAF0CA" stroke-width="1.7" stroke-linecap="round"/></svg>',
    account: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="11.5" r="4.8" fill="rgba(110,231,183,0.24)" stroke="#6EE7B7" stroke-width="1.75"/><path d="M7.5 25.5C7.5 21.2 11.2 18.5 16 18.5C20.8 18.5 24.5 21.2 24.5 25.5" stroke="#6EE7B7" stroke-width="1.75" stroke-linecap="round"/></svg>',

    dashboard: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="5" y="5" width="9.5" height="11" rx="2.8" fill="rgba(91,140,255,0.26)" stroke="#93C5FD" stroke-width="1.7"/><rect x="17.5" y="5" width="9.5" height="7" rx="2.8" fill="rgba(245,158,11,0.22)" stroke="#FDE68A" stroke-width="1.7"/><rect x="5" y="19" width="9.5" height="8" rx="2.8" fill="rgba(16,185,129,0.2)" stroke="#6EE7B7" stroke-width="1.7"/><rect x="17.5" y="15" width="9.5" height="12" rx="2.8" fill="rgba(91,140,255,0.2)" stroke="#93C5FD" stroke-width="1.7"/></svg>',
    leads: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 7H27L19 16.5V25L13 22V16.5L5 7Z" fill="rgba(91,140,255,0.25)" stroke="#93C5FD" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    duplicates: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="3" fill="rgba(245,158,11,0.2)" stroke="#FDE68A" stroke-width="1.65"/><rect x="14" y="14" width="12" height="12" rx="3" fill="rgba(91,140,255,0.28)" stroke="#93C5FD" stroke-width="1.65"/></svg>',
    email: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="7.5" width="23" height="17" rx="4" fill="rgba(91,140,255,0.24)" stroke="#93C5FD" stroke-width="1.75"/><path d="M5.5 9.5L16 17.5L26.5 9.5" stroke="#EFF6FF" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    digest: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(245,158,11,0.26)" stroke="#FDE68A" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    connectors: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M13 19L19 13M10.5 15.5L8.5 17.5A4.2 4.2 0 1 0 14.5 23.5L16.5 21.5M21.5 16.5L23.5 14.5A4.2 4.2 0 1 0 17.5 8.5L15.5 10.5" stroke="#6EE7B7" stroke-width="1.8" stroke-linecap="round"/></svg>',
    ecosystem: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5L26 10.5V21.5L16 27L6 21.5V10.5L16 5Z" fill="rgba(91,140,255,0.22)" stroke="#93C5FD" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 16L26 10.5M16 16L6 10.5M16 16V27" stroke="#DBEAFE" stroke-width="1.4"/></svg>',
    audit: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M8 5.5H19L24.5 11V26.5H8V5.5Z" fill="rgba(91,140,255,0.2)" stroke="#93C5FD" stroke-width="1.75" stroke-linejoin="round"/><path d="M12 15.5H20M12 20H17.5" stroke="#EFF6FF" stroke-width="1.5" stroke-linecap="round"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="12.5" cy="11.5" r="4" fill="rgba(91,140,255,0.26)" stroke="#93C5FD" stroke-width="1.7"/><circle cx="21.5" cy="13" r="3" stroke="#60A5FA" stroke-width="1.6"/><path d="M5.5 25C5.5 21 8.5 18.5 12.5 18.5C16.5 18.5 19.5 21 19.5 25" stroke="#93C5FD" stroke-width="1.7" stroke-linecap="round"/></svg>',
    security: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L25.5 8.5V15.5C25.5 21.5 21.5 25.8 16 27.5C10.5 25.8 6.5 21.5 6.5 15.5V8.5L16 4.5Z" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="#ECFDF5" stroke-width="1.8" stroke-linecap="round"/></svg>',
    revenue: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 22L12.5 15.5L17 19L25.5 10.5" stroke="#6EE7B7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 10.5H25.5V16" stroke="#6EE7B7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    company: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="6" y="6" width="20" height="20" rx="4" fill="rgba(91,140,255,0.22)" stroke="#93C5FD" stroke-width="1.7"/><path d="M11 11H14M18 11H21M11 16H14M18 16H21M14 26V21H18V26" stroke="#EFF6FF" stroke-width="1.5" stroke-linecap="round"/></svg>',

    pipeline: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="6" width="6.5" height="20" rx="2.2" fill="rgba(56,189,248,0.28)" stroke="#7DD3FC" stroke-width="1.6"/><rect x="12.8" y="6" width="6.5" height="14" rx="2.2" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.6"/><rect x="21" y="6" width="6.5" height="17" rx="2.2" fill="rgba(196,181,253,0.22)" stroke="#C4B5FD" stroke-width="1.6"/></svg>',
    drive: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 10C5 8.3 6.3 7 8 7H13L15.5 10H24C25.7 10 27 11.3 27 13V23C27 24.7 25.7 26 24 26H8C6.3 26 5 24.7 5 23V10Z" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    composer: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(186,230,253,0.28)" stroke="#7DD3FC" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    profile: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="11.5" r="4.8" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.75"/><path d="M7.5 25.5C7.5 21.2 11.2 18.5 16 18.5C20.8 18.5 24.5 21.2 24.5 25.5" stroke="#BAE6FD" stroke-width="1.75" stroke-linecap="round"/></svg>',
    certs: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="13" r="6.5" fill="rgba(245,158,11,0.24)" stroke="#FDE68A" stroke-width="1.75"/><path d="M12.5 18.5L11 27L16 24L21 27L19.5 18.5" stroke="#FBBF24" stroke-width="1.65" stroke-linejoin="round"/></svg>',
    storage: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><ellipse cx="16" cy="9" rx="9.5" ry="4" fill="rgba(56,189,248,0.26)" stroke="#7DD3FC" stroke-width="1.7"/><path d="M6.5 9V23C6.5 25.2 10.8 27 16 27C21.2 27 25.5 25.2 25.5 23V9" stroke="#7DD3FC" stroke-width="1.7"/><path d="M6.5 16C6.5 18.2 10.8 20 16 20C21.2 20 25.5 18.2 25.5 16" stroke="#BAE6FD" stroke-width="1.4"/></svg>',
    'recruiter-vacancies': '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="5" y="10" width="22" height="15.5" rx="4" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.75"/><path d="M12 10V7.5C12 6.4 12.9 5.5 14 5.5H18C19.1 5.5 20 6.4 20 7.5V10" stroke="#E0F2FE" stroke-width="1.7"/></svg>',
    'recruiter-matches': '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><polygon points="16,5 26,12 22,25 10,25 6,12" fill="rgba(56,189,248,0.22)" stroke="#7DD3FC" stroke-width="1.7" stroke-linejoin="round"/><circle cx="16" cy="16" r="3" fill="#E0F2FE"/></svg>',
    'drive-permissions': '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L25.5 8.5V15.5C25.5 21.5 21.5 25.8 16 27.5C10.5 25.8 6.5 21.5 6.5 15.5V8.5L16 4.5Z" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="#ECFDF5" stroke-width="1.8" stroke-linecap="round"/></svg>',

    command: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" stroke-width="1.75"/><path d="M16 16L22 10" stroke="#FEF3C7" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="16" r="2.5" fill="#FDE68A"/></svg>',
    markets: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 7V25M16 9V23M23 6V24" stroke="#94A3B8" stroke-width="1.4" stroke-linecap="round"/><rect x="7" y="12" width="4" height="8" rx="1" fill="#34D399"/><rect x="14" y="13" width="4" height="6" rx="1" fill="#F87171"/><rect x="21" y="9" width="4" height="9" rx="1" fill="#34D399"/></svg>',
    intelligence: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    strategies: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M11 8L6 16L11 24M21 8L26 16L21 24M18 6L14 26" stroke="#C4B5FD" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    portfolio: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(245,158,11,0.22)" stroke="#FDE68A" stroke-width="1.75"/><path d="M4.5 13H27.5M18 19H23" stroke="#FEF3C7" stroke-width="1.65" stroke-linecap="round"/></svg>',
    ops: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L25.5 8.5V15.5C25.5 21.5 21.5 25.8 16 27.5C10.5 25.8 6.5 21.5 6.5 15.5V8.5L16 4.5Z" fill="rgba(16,185,129,0.24)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="#ECFDF5" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  var BOOT_LOADERS = {
    gaia: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><g class="bc-anim-gaia-ring"><circle cx="32" cy="32" r="22" stroke="#34D399" stroke-width="2.2" stroke-dasharray="10 6"/><ellipse cx="32" cy="32" rx="22" ry="9" stroke="#A7F3D0" stroke-width="1.6"/></g><g class="bc-anim-gaia-core"><circle cx="32" cy="32" r="7" fill="rgba(16,185,129,0.35)" stroke="#6EE7B7" stroke-width="1.8"/><circle cx="32" cy="32" r="3" fill="#ECFDF5"/></g></svg></div><div class="bc-loader-label">GAIA Engine</div><div class="bc-loader-sub">Spinning orbital telemetry ring…</div>',
    one: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><path class="bc-anim-one-bot" d="M12 42L32 53L52 42" stroke="#E6C987" stroke-width="2.4" stroke-linecap="round"/><path class="bc-anim-one-mid" d="M12 33L32 44L52 33" stroke="#A78BFA" stroke-width="2.6" stroke-linecap="round"/><path class="bc-anim-one-top" d="M32 13L52 24L32 35L12 24L32 13Z" fill="rgba(196,181,253,0.32)" stroke="#C4B5FD" stroke-width="2.4" stroke-linejoin="round"/></svg></div><div class="bc-loader-label">ONE Workspace</div><div class="bc-loader-sub">Stacking 3-layer Business OS folders…</div>',
    leadforge: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><path class="bc-anim-lf-outer" d="M35 9C43 17 46 25 46 34C46 43.5 39.2 53 32 55C24.8 53 18 43.5 18 34C18 29 19.6 24.4 22.4 20.6C23.2 24.6 26 27 28 27C28 19 31.2 13 35 9Z" fill="rgba(91,140,255,0.28)" stroke="#93C5FD" stroke-width="2.4" stroke-linejoin="round"/><path class="bc-anim-lf-inner" d="M32 47C35.6 45.6 38 42 38 38C38 34.8 36 32 33.4 30.4C32.6 34 30.4 35.6 28.6 35.6C27 37.6 26.4 39.6 26.8 42C27.6 44.8 29.6 46.4 32 47Z" fill="rgba(245,158,11,0.62)" stroke="#FDE68A" stroke-width="1.8"/></svg></div><div class="bc-loader-label">LeadForge CRM</div><div class="bc-loader-sub">Igniting inner core → full outer flame…</div>',
    applyos: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="16" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" stroke-width="2"/><ellipse cx="32" cy="32" rx="16" ry="7" stroke="#7DD3FC" stroke-width="1.4" stroke-dasharray="3 3"/><ellipse cx="32" cy="32" rx="7" ry="16" stroke="#7DD3FC" stroke-width="1.4"/><g class="bc-anim-ao-orbit"><circle cx="32" cy="32" r="24" stroke="rgba(186,230,253,0.35)" stroke-width="1.5" stroke-dasharray="4 4"/><path d="M51 17L58 18L55 24.5" stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 21L57 18.5" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round"/></g></svg></div><div class="bc-loader-label">ApplyOS + HCE</div><div class="bc-loader-sub">Orbiting global career & candidate graph…</div>',
    'fx-engine': '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><rect x="10" y="14" width="44" height="36" rx="10" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" stroke-width="2.2"/><g class="bc-anim-fx-pulse"><path d="M18 39L26 29L34 34L45 22" stroke="#FEF3C7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 22H45V28" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg></div><div class="bc-loader-label">FX Engine</div><div class="bc-loader-sub">Climbing execution curve → verifying 12-Gate lock…</div>',
    kulalend: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><g class="bc-anim-kl-vault"><path d="M32 7L53 15V31C53 44.5 43.8 53.6 32 57.5C20.2 53.6 11 44.5 11 31V15L32 7Z" fill="rgba(20,184,166,0.22)" stroke="#5EEAD4" stroke-width="2.3" stroke-linejoin="round"/><path d="M32 13L47 19V30.5C47 40.5 40.5 47.4 32 50.6C23.5 47.4 17 40.5 17 30.5V19L32 13Z" stroke="rgba(94,234,212,0.45)" stroke-width="1.3" stroke-dasharray="3 3"/></g><g class="bc-anim-kl-seed"><path d="M24 41V23M24 33L35 23M29 29L39 41" stroke="#F3D99B" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="38" cy="21" r="3.2" fill="#F3D99B" stroke="#14B8A6" stroke-width="1.4"/></g></svg></div><div class="bc-loader-label">KulaLend OS</div><div class="bc-loader-sub">Locking capital vault → verifying double-entry ledger…</div>'
  };

  function iconMarkup(name, size) {
    var sz = size === 'sm' ? ' bc-icon-sm' : size === 'lg' ? ' bc-icon-lg' : '';
    var svg = ICONS[name] || ICONS[appId] || ICONS.one;
    return '<span class="bc-icon-3d' + sz + '" aria-hidden="true">' + svg + '</span>';
  }

  // ==================== STUDIO CHART & VISUAL WIDGET RENDERERS ====================

  // 1. Circular Fit / Lead Score Ring
  function scoreRingMarkup(value, opts) {
    opts = opts || {};
    var v = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    var size = Number(opts.size) || 46;
    var suffix = opts.suffix !== undefined ? opts.suffix : '';
    var defColor = (APP_ACCENTS[appId] || APP_ACCENTS.applyos).primary;
    var col = opts.color || (v >= 88 ? '#34D399' : defColor);
    var r = 17.5;
    var c = (2 * Math.PI * r).toFixed(2);
    var off = (2 * Math.PI * r * (1 - v / 100)).toFixed(2);
    return (
      '<span class="bc-score-ring" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 44 44" style="transform:rotate(-90deg)">' +
      '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3.6"/>' +
      '<circle cx="22" cy="22" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="3.6" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" stroke-linecap="round"/>' +
      '</svg>' +
      '<span class="bc-ring-label">' + v + suffix + '</span>' +
      '</span>'
    );
  }

  // 2. 5-Axis Live HCE Polygon Radar Chart
  function hceRadarMarkup(weights, opts) {
    opts = opts || {};
    var w = weights || { role: 5, experience: 4, skills: 5, education: 3, location: 2 };
    var keys = opts.keys || Object.keys(w).slice(0, 5);
    while (keys.length < 5) keys.push('axis' + keys.length);
    var labels = opts.labels || keys.map(function (k) {
      var map = { role: 'Role Fit', experience: 'Exp', exp: 'Exp', skills: 'Skills', education: 'Education', domain: 'Domain', location: 'Location', velocity: 'Velocity', culture: 'Culture' };
      return map[k] || (k.charAt(0).toUpperCase() + k.slice(1));
    });
    var vals = keys.map(function (k) { return Math.max(0.5, Number(w[k]) || 1); });
    var maxVal = Number(opts.max) || (Math.max.apply(null, vals) <= 5 ? 5 : 60);
    var cx = 130, cy = 120, maxR = 80;
    var palette = APP_ACCENTS[appId] || APP_ACCENTS.applyos;
    var strokeCol = opts.color || palette.primary;
    var labelCol = palette.secondary;

    var grid = [0.33, 0.66, 1].map(function (f) {
      var gp = keys.map(function (_, i) {
        var a = -Math.PI / 2 + i * (2 * Math.PI / 5);
        return (cx + maxR * f * Math.cos(a)).toFixed(1) + ',' + (cy + maxR * f * Math.sin(a)).toFixed(1);
      }).join(' ');
      return '<polygon points="' + gp + '" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="1"/>';
    }).join('');

    var axes = keys.map(function (_, i) {
      var a = -Math.PI / 2 + i * (2 * Math.PI / 5);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + maxR * Math.cos(a)).toFixed(1) + '" y2="' + (cy + maxR * Math.sin(a)).toFixed(1) + '" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>';
    }).join('');

    var pts = vals.map(function (val, i) {
      var a = -Math.PI / 2 + i * (2 * Math.PI / 5);
      var r = Math.min(1, val / maxVal) * maxR;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });

    var polyPts = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var dots = pts.map(function (p) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.8" fill="#F0F9FF" stroke="' + strokeCol + '" stroke-width="1.5"/>';
    }).join('');
    var lbls = labels.map(function (l, i) {
      var a = -Math.PI / 2 + i * (2 * Math.PI / 5);
      return '<text x="' + (cx + (maxR + 22) * Math.cos(a)).toFixed(1) + '" y="' + (cy + (maxR + 20) * Math.sin(a) + 3).toFixed(1) + '" text-anchor="middle" fill="' + labelCol + '" font-size="10.5" font-family="JetBrains Mono, ui-monospace, monospace">' + l + '</text>';
    }).join('');

    return '<svg viewBox="0 0 260 240" style="width:100%;max-width:270px;display:block;margin:0 auto">' +
      grid + axes +
      '<polygon points="' + polyPts + '" fill="color-mix(in srgb, ' + strokeCol + ' 28%, transparent)" stroke="' + strokeCol + '" stroke-width="2.2"/>' +
      dots + lbls + '</svg>';
  }

  // 3. Glowing Dual-Line SVG Area Chart (Revenue, Pipeline, Throughput, Equity Curve)
  function areaChartMarkup(opts) {
    opts = opts || {};
    var series = Array.isArray(opts.series) && opts.series.length > 1 ? opts.series.map(Number) : [24, 34, 42, 48, 64, 78, 92];
    var secondary = Array.isArray(opts.secondary) && opts.secondary.length > 1 ? opts.secondary.map(Number) : null;
    var labels = Array.isArray(opts.labels) ? opts.labels : [];
    var palette = APP_ACCENTS[appId] || APP_ACCENTS.leadforge;
    var col = opts.color || palette.primary;
    var lineCol = opts.lineColor || palette.secondary;
    var w = 560, h = 170, padT = 18, padB = 14;
    var allVals = series.concat(secondary || []);
    var maxV = Math.max.apply(null, allVals.concat([1]));
    var minV = Math.min.apply(null, allVals.concat([0]));
    var span = Math.max(1, maxV - minV);
    var gid = 'bcAreaG_' + Math.random().toString(36).slice(2, 8);

    function toXY(arr) {
      return arr.map(function (v, i) {
        var x = (i / (arr.length - 1)) * w;
        var y = padT + (1 - (v - minV) / span) * (h - padT - padB);
        return [x, y];
      });
    }
    var p1 = toXY(series);
    var dLine = 'M' + p1.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L');
    var dArea = dLine + ' L' + w + ',' + h + ' L0,' + h + ' Z';

    var secPath = '';
    if (secondary) {
      var p2 = toXY(secondary);
      secPath = '<path d="M' + p2.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L') + '" fill="none" stroke="#FDE68A" stroke-width="2" stroke-dasharray="5 4"/>';
    }

    var lastPt = p1[p1.length - 1];
    var axisHtml = labels.length
      ? '<div class="bc-chart-axis">' + labels.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>'
      : '';

    return '<div class="bc-chart-well">' +
      '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:' + (opts.height || 168) + 'px;display:block" preserveAspectRatio="none">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + col + '" stop-opacity="0.44"/>' +
      '<stop offset="100%" stop-color="' + col + '" stop-opacity="0.02"/>' +
      '</linearGradient></defs>' +
      '<line x1="0" y1="46" x2="' + w + '" y2="46" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4 4"/>' +
      '<line x1="0" y1="104" x2="' + w + '" y2="104" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4 4"/>' +
      '<path d="' + dArea + '" fill="url(#' + gid + ')"/>' +
      '<path d="' + dLine + '" fill="none" stroke="' + lineCol + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      secPath +
      '<circle cx="' + lastPt[0].toFixed(1) + '" cy="' + lastPt[1].toFixed(1) + '" r="4.5" fill="' + col + '" stroke="#FFFFFF" stroke-width="1.6"/>' +
      '</svg>' + axisHtml + '</div>';
  }

  // 4. Conversion Funnel Bars
  function funnelMarkup(stages) {
    var palette = APP_ACCENTS[appId] || APP_ACCENTS.leadforge;
    var list = Array.isArray(stages) && stages.length ? stages : [
      { label: 'Total Leads', count: 0, pct: 100, color: palette.primary }
    ];
    return '<div class="bc-funnel">' + list.map(function (s) {
      var pct = Math.max(4, Math.min(100, Number(s.pct) || 0));
      var col = s.color || palette.primary;
      return '<div class="bc-funnel-row">' +
        '<div class="bc-funnel-meta"><span>' + s.label + '</span><strong>' + s.count + '</strong></div>' +
        '<div class="bc-funnel-track"><div class="bc-funnel-fill" style="width:' + pct + '%;background:' + col + '"></div></div>' +
        '</div>';
    }).join('') + '</div>';
  }

  // 5. 12-Gate Institutional Safety Circular Gauge (FX Engine)
  function gateGaugeMarkup(passed, total) {
    var p = Number(passed) || 0;
    var t = Math.max(1, Number(total) || 12);
    var r = 42, c = (2 * Math.PI * r).toFixed(2), off = (2 * Math.PI * r * (1 - p / t)).toFixed(2);
    var col = p === t ? '#34D399' : '#F59E0B';
    return '<div style="position:relative;width:116px;height:116px;margin:0 auto;display:flex;align-items:center;justify-content:center">' +
      '<svg width="116" height="116" viewBox="0 0 100 100" style="transform:rotate(-90deg)">' +
      '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/>' +
      '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="8" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" stroke-linecap="round"/>' +
      '</svg>' +
      '<div style="position:absolute;text-align:center"><div style="font-size:20px;font-weight:800;font-family:JetBrains Mono,monospace">' + p + '/' + t + '</div><div style="font-size:9px;color:#9A9FB0;font-family:JetBrains Mono,monospace">GATES</div></div>' +
      '</div>';
  }

  // 6. Monte Carlo 1,000-Path Equity Fan SVG (FX Engine)
  function monteCarloMarkup(winRate) {
    var wr = Math.max(40, Math.min(80, Number(winRate) || 62));
    var yMid1 = Math.max(25, 95 - (wr - 50) * 2.2);
    var yTop = Math.max(10, 65 - (wr - 50) * 2.6);
    var yBot = Math.min(140, 125 - (wr - 50) * 0.8);
    var mMid = Math.max(40, 105 - (wr - 50) * 1.5);
    var mEnd = Math.max(20, 88 - (wr - 50) * 1.9);
    return '<div class="bc-chart-well"><svg viewBox="0 0 500 150" style="width:100%;height:155px;display:block" preserveAspectRatio="none">' +
      '<polygon points="0,115 250,' + yMid1 + ' 500,' + yTop + ' 500,' + yBot + ' 250,122 0,115" fill="rgba(245,158,11,0.20)"/>' +
      '<polyline points="0,115 250,' + mMid + ' 500,' + mEnd + '" fill="none" stroke="#34D399" stroke-width="2.5"/>' +
      '<polyline points="0,115 250,122 500,' + yBot + '" fill="none" stroke="#F87171" stroke-width="1.6" stroke-dasharray="4 4"/>' +
      '</svg></div>';
  }

  function safeJson(str, fallback) {
    if (!str) return fallback;
    try { return JSON.parse(str); } catch (e) { return fallback; }
  }

  // Register Custom Elements so React, Thymeleaf, and Vanilla apps can render Studio charts declaratively!
  if (typeof customElements !== 'undefined') {
    if (!customElements.get('bc-icon')) {
      customElements.define('bc-icon', class extends HTMLElement {
        static get observedAttributes() { return ['name', 'size']; }
        connectedCallback() { this.render(); }
        attributeChangedCallback() { this.render(); }
        render() { this.innerHTML = iconMarkup(this.getAttribute('name') || appId, this.getAttribute('size') || 'md'); }
      });
    }
    if (!customElements.get('bc-score-ring')) {
      customElements.define('bc-score-ring', class extends HTMLElement {
        static get observedAttributes() { return ['value', 'color', 'suffix', 'size']; }
        connectedCallback() { this.render(); }
        attributeChangedCallback() { this.render(); }
        render() {
          this.innerHTML = scoreRingMarkup(this.getAttribute('value'), {
            color: this.getAttribute('color') || undefined,
            suffix: this.getAttribute('suffix') || '',
            size: this.getAttribute('size') || 46
          });
        }
      });
    }
    if (!customElements.get('bc-hce-radar')) {
      customElements.define('bc-hce-radar', class extends HTMLElement {
        static get observedAttributes() { return ['weights', 'labels', 'max', 'color']; }
        connectedCallback() { this.render(); }
        attributeChangedCallback() { this.render(); }
        render() {
          this.innerHTML = hceRadarMarkup(
            safeJson(this.getAttribute('weights'), null),
            {
              labels: safeJson(this.getAttribute('labels'), null),
              max: this.getAttribute('max') || undefined,
              color: this.getAttribute('color') || undefined
            }
          );
        }
      });
    }
    if (!customElements.get('bc-area-chart')) {
      customElements.define('bc-area-chart', class extends HTMLElement {
        static get observedAttributes() { return ['series', 'secondary', 'labels', 'color', 'height']; }
        connectedCallback() { this.render(); }
        attributeChangedCallback() { this.render(); }
        render() {
          this.innerHTML = areaChartMarkup({
            series: safeJson(this.getAttribute('series'), null),
            secondary: safeJson(this.getAttribute('secondary'), null),
            labels: safeJson(this.getAttribute('labels'), null),
            color: this.getAttribute('color') || undefined,
            height: Number(this.getAttribute('height')) || 168
          });
        }
      });
    }
    if (!customElements.get('bc-funnel')) {
      customElements.define('bc-funnel', class extends HTMLElement {
        static get observedAttributes() { return ['stages']; }
        connectedCallback() { this.render(); }
        attributeChangedCallback() { this.render(); }
        render() { this.innerHTML = funnelMarkup(safeJson(this.getAttribute('stages'), [])); }
      });
    }
    if (!customElements.get('bc-gate-gauge')) {
      customElements.define('bc-gate-gauge', class extends HTMLElement {
        static get observedAttributes() { return ['passed', 'total']; }
        connectedCallback() { this.render(); }
        attributeChangedCallback() { this.render(); }
        render() { this.innerHTML = gateGaugeMarkup(this.getAttribute('passed'), this.getAttribute('total')); }
      });
    }
    if (!customElements.get('bc-monte-carlo')) {
      customElements.define('bc-monte-carlo', class extends HTMLElement {
        static get observedAttributes() { return ['win-rate']; }
        connectedCallback() { this.render(); }
        attributeChangedCallback() { this.render(); }
        render() { this.innerHTML = monteCarloMarkup(this.getAttribute('win-rate')); }
      });
    }
  }

  function mountIcons(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-bc-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var name = el.getAttribute('data-bc-icon');
      if (!name || el.getAttribute('data-bc-icon-rendered') === name) continue;
      el.innerHTML = iconMarkup(name, el.getAttribute('data-bc-size') || 'sm');
      el.setAttribute('data-bc-icon-rendered', name);
    }
    var rings = scope.querySelectorAll('[data-bc-ring]');
    for (var r = 0; r < rings.length; r++) {
      var rel = rings[r];
      var rv = rel.getAttribute('data-bc-ring');
      if (rel.getAttribute('data-bc-ring-rendered') === rv) continue;
      rel.innerHTML = scoreRingMarkup(rv, {
        suffix: rel.getAttribute('data-bc-suffix') || '',
        size: rel.getAttribute('data-bc-size') || 44,
        color: rel.getAttribute('data-bc-color') || undefined
      });
      rel.setAttribute('data-bc-ring-rendered', rv);
    }
    var boots = scope.querySelectorAll('[data-bc-boot]');
    for (var j = 0; j < boots.length; j++) {
      var b = boots[j];
      var targetApp = b.getAttribute('data-bc-boot') || appId;
      if (b.getAttribute('data-bc-boot-rendered') === targetApp) continue;
      b.innerHTML = BOOT_LOADERS[targetApp] || BOOT_LOADERS.one;
      b.setAttribute('data-bc-boot-rendered', targetApp);
    }
  }

  function injectBackdrop() {
    if (!document.body) return;
    if (!document.querySelector('.bc-matte-backdrop')) {
      var bg = document.createElement('div');
      bg.className = 'bc-matte-backdrop';
      bg.setAttribute('aria-hidden', 'true');
      document.body.prepend(bg);
    }
    if (!document.querySelector('.bc-matte-grain')) {
      var grain = document.createElement('div');
      grain.className = 'bc-matte-grain';
      grain.setAttribute('aria-hidden', 'true');
      document.body.prepend(grain);
    }
    if (!document.querySelector('.bc-ambient-orb-1')) {
      var orb1 = document.createElement('div');
      orb1.className = 'bc-ambient-orb bc-ambient-orb-1';
      orb1.setAttribute('aria-hidden', 'true');
      var orb2 = document.createElement('div');
      orb2.className = 'bc-ambient-orb bc-ambient-orb-2';
      orb2.setAttribute('aria-hidden', 'true');
      document.body.prepend(orb2);
      document.body.prepend(orb1);
    }
  }

  function setAppearance(opts) {
    opts = opts || {};
    if (opts.finish) {
      if (opts.finish === 'deep-matte') document.documentElement.setAttribute('data-bc-finish', 'deep-matte');
      else document.documentElement.removeAttribute('data-bc-finish');
      try { localStorage.setItem('bc_studio_finish', opts.finish); } catch (e) {}
    }
    if (opts.glow !== undefined) {
      var off = opts.glow === false || opts.glow === 'off';
      if (off) document.documentElement.setAttribute('data-bc-glow', 'off');
      else document.documentElement.removeAttribute('data-bc-glow');
      try { localStorage.setItem('bc_studio_glow', off ? 'off' : 'on'); } catch (e) {}
    }
  }


  function bindProfileMenus() {
    if (window.__BC_PROFILE_MENUS_BOUND__) return;
    window.__BC_PROFILE_MENUS_BOUND__ = true;
    document.addEventListener('click', function (ev) {
      var trigger = ev.target && ev.target.closest ? ev.target.closest('[data-bc-profile-trigger]') : null;
      var menus = document.querySelectorAll('[data-bc-profile-menu]');
      if (trigger) {
        var host = trigger.closest('[data-bc-profile-menu]');
        var willOpen = host && !host.classList.contains('is-open');
        for (var i = 0; i < menus.length; i++) {
          menus[i].classList.remove('is-open');
          var t = menus[i].querySelector('[data-bc-profile-trigger]');
          if (t) t.setAttribute('aria-expanded', 'false');
        }
        if (host && willOpen) {
          host.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
        return;
      }
      var insidePopover = ev.target && ev.target.closest ? ev.target.closest('.bc-profile-popover') : null;
      if (insidePopover) {
        var item = ev.target.closest('.bc-profile-item, a[role="menuitem"], button[role="menuitem"]');
        if (item && !item.hasAttribute('data-bc-keep-open')) {
          var host2 = insidePopover.closest('[data-bc-profile-menu]');
          if (host2) {
            host2.classList.remove('is-open');
            var t2 = host2.querySelector('[data-bc-profile-trigger]');
            if (t2) t2.setAttribute('aria-expanded', 'false');
          }
        }
        return;
      }
      for (var j = 0; j < menus.length; j++) {
        menus[j].classList.remove('is-open');
        var t3 = menus[j].querySelector('[data-bc-profile-trigger]');
        if (t3) t3.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      var menus = document.querySelectorAll('[data-bc-profile-menu].is-open');
      for (var i = 0; i < menus.length; i++) {
        menus[i].classList.remove('is-open');
        var t = menus[i].querySelector('[data-bc-profile-trigger]');
        if (t) t.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function init() {
    injectBackdrop();
    mountIcons(document);
    bindProfileMenus();
    if (typeof MutationObserver !== 'undefined' && document.body) {
      var timer = null;
      var obs = new MutationObserver(function () {
        if (timer) return;
        timer = setTimeout(function () {
          timer = null;
          mountIcons(document);
        }, 35);
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.BroCodeStudio = {
    version: '2.3.0',
    appId: appId,
    icon: iconMarkup,
    scoreRing: scoreRingMarkup,
    hceRadar: hceRadarMarkup,
    areaChart: areaChartMarkup,
    funnel: funnelMarkup,
    gateGauge: gateGaugeMarkup,
    monteCarlo: monteCarloMarkup,
    setAppearance: setAppearance,
    bootLoader: function (id) { return BOOT_LOADERS[id || appId] || BOOT_LOADERS.one; },
    mountIcons: mountIcons,
    iconNames: Object.keys(ICONS)
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
