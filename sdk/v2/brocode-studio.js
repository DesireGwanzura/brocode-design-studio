/* ============================================================================
   BroCode Design Studio — Central Runtime, 3D-Outline Icon Engine & Boot Loaders (v2.0.0)
   Served centrally from https://brocode-design-studio.pages.dev/sdk/v2/brocode-studio.js
   Zero arbitrary JS execution · Zero AI credits · Offline-safe · Login-safe
   ============================================================================ */
(function () {
  if (window.__BC_STUDIO_V2_LOADED__) return;
  window.__BC_STUDIO_V2_LOADED__ = true;

  var scriptEl = document.currentScript || document.querySelector('script[data-bc-app]');
  var appId = (scriptEl && scriptEl.getAttribute('data-bc-app')) || document.documentElement.getAttribute('data-bc-app') || 'one';
  document.documentElement.setAttribute('data-bc-app', appId);

  // Unified 3D-Outline SVG Icon Registry across all 5 BroCode apps
  var ICONS = {
    // Brand logos
    gaia: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(16,185,129,0.24)" stroke="#34D399" stroke-width="1.75"/><ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" stroke-width="1.35"/><circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" stroke-width="1.2"/></svg>',
    one: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5L27 11L16 17L5 11L16 5Z" fill="rgba(196,181,253,0.34)" stroke="#C4B5FD" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 16.5L16 22.5L27 16.5" stroke="#A78BFA" stroke-width="1.7" stroke-linecap="round"/><path d="M5 21.5L16 27.5L27 21.5" stroke="#E6C987" stroke-width="1.6" stroke-linecap="round"/></svg>',
    leadforge: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M17.5 4.5C21.5 8.5 23 12.5 23 17C23 21.8 19.6 26.5 16 27.5C12.4 26.5 9 21.8 9 17C9 14.5 9.8 12.2 11.2 10.3C11.6 12.3 13 13.5 14 13.5C14 9.5 15.6 6.5 17.5 4.5Z" fill="rgba(91,140,255,0.28)" stroke="#93C5FD" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 23.5C17.8 22.8 19 21 19 19C19 17.4 18 16 16.7 15.2C16.3 17 15.2 17.8 14.3 17.8C13.5 18.8 13.2 19.8 13.4 21C13.8 22.4 14.8 23.2 16 23.5Z" fill="rgba(245,158,11,0.62)" stroke="#FDE68A" stroke-width="1.2"/></svg>',
    applyos: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(56,189,248,0.25)" stroke="#38BDF8" stroke-width="1.75"/><circle cx="16" cy="16" r="5.5" stroke="#BAE6FD" stroke-width="1.4" stroke-dasharray="2.5 2.5"/><path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5" stroke="#E0F2FE" stroke-width="1.65" stroke-linecap="round"/></svg>',
    fxengine: '<svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="6.5" width="23" height="19" rx="5.5" fill="rgba(245,158,11,0.22)" stroke="#FBBF24" stroke-width="1.75"/><path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5" stroke="#FEF3C7" stroke-width="1.75" stroke-linecap="round"/><circle cx="22.5" cy="11.5" r="1.7" fill="#FEF3C7"/></svg>',

    // GAIA icons
    overview: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(16,185,129,0.24)" stroke="#34D399" stroke-width="1.75"/><ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" stroke-width="1.35"/><circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" stroke-width="1.2"/></svg>',
    journeys: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" stroke-width="1.75"/><path d="M21 11L18.2 18.2L11 21L13.8 13.8L21 11Z" fill="rgba(224,242,254,0.34)" stroke="#E0F2FE" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    incidents: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 5.5L27 24.5H5L16 5.5Z" fill="rgba(248,113,113,0.26)" stroke="#FCA5A5" stroke-width="1.75" stroke-linejoin="round"/><path d="M16 12.5V18" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/><circle cx="16" cy="21.5" r="1.3" fill="#FFFFFF"/></svg>',
    rules: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="9.5" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" stroke-width="1.75" stroke-dasharray="4 3"/><circle cx="16" cy="16" r="4" fill="rgba(254,243,199,0.28)" stroke="#FEF3C7" stroke-width="1.6"/></svg>',
    sources: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="3" fill="#6EE7B7"/><path d="M11.5 11.5A6.5 6.5 0 0 0 11.5 20.5M20.5 11.5A6.5 6.5 0 0 1 20.5 20.5M8 8A11.3 11.3 0 0 0 8 24M24 8A11.3 11.3 0 0 1 24 24" stroke="#34D399" stroke-width="1.7" stroke-linecap="round"/></svg>',
    webhooks: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M13 19L19 13M10.5 15.5L8.5 17.5A4.2 4.2 0 1 0 14.5 23.5L16.5 21.5M21.5 16.5L23.5 14.5A4.2 4.2 0 1 0 17.5 8.5L15.5 10.5" stroke="#C4B5FD" stroke-width="1.8" stroke-linecap="round"/></svg>',
    explorer: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="14.5" cy="14.5" r="7.5" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.75"/><path d="M20.2 20.2L26 26" stroke="#ECFDF5" stroke-width="2" stroke-linecap="round"/></svg>',
    brain: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(16,185,129,0.24)" stroke="#6EE7B7" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    bolt: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M17.5 4.5L7.5 17.5H15.5L14 27.5L24.5 14.5H16.5L17.5 4.5Z" fill="rgba(245,158,11,0.28)" stroke="#FDE68A" stroke-width="1.7" stroke-linejoin="round"/></svg>',

    // ONE Workspace icons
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

    // LeadForge icons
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

    // ApplyOS + HCE icons
    pipeline: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="6" width="6.5" height="20" rx="2.2" fill="rgba(56,189,248,0.28)" stroke="#7DD3FC" stroke-width="1.6"/><rect x="12.8" y="6" width="6.5" height="14" rx="2.2" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.6"/><rect x="21" y="6" width="6.5" height="17" rx="2.2" fill="rgba(196,181,253,0.22)" stroke="#C4B5FD" stroke-width="1.6"/></svg>',
    drive: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 10C5 8.3 6.3 7 8 7H13L15.5 10H24C25.7 10 27 11.3 27 13V23C27 24.7 25.7 26 24 26H8C6.3 26 5 24.7 5 23V10Z" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.75" stroke-linejoin="round"/></svg>',
    composer: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(186,230,253,0.28)" stroke="#7DD3FC" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    profile: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="11.5" r="4.8" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.75"/><path d="M7.5 25.5C7.5 21.2 11.2 18.5 16 18.5C20.8 18.5 24.5 21.2 24.5 25.5" stroke="#BAE6FD" stroke-width="1.75" stroke-linecap="round"/></svg>',
    certs: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="13" r="6.5" fill="rgba(245,158,11,0.24)" stroke="#FDE68A" stroke-width="1.75"/><path d="M12.5 18.5L11 27L16 24L21 27L19.5 18.5" stroke="#FBBF24" stroke-width="1.65" stroke-linejoin="round"/></svg>',
    storage: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><ellipse cx="16" cy="9" rx="9.5" ry="4" fill="rgba(56,189,248,0.26)" stroke="#7DD3FC" stroke-width="1.7"/><path d="M6.5 9V23C6.5 25.2 10.8 27 16 27C21.2 27 25.5 25.2 25.5 23V9" stroke="#7DD3FC" stroke-width="1.7"/><path d="M6.5 16C6.5 18.2 10.8 20 16 20C21.2 20 25.5 18.2 25.5 16" stroke="#BAE6FD" stroke-width="1.4"/></svg>',
    'recruiter-vacancies': '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="5" y="10" width="22" height="15.5" rx="4" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.75"/><path d="M12 10V7.5C12 6.4 12.9 5.5 14 5.5H18C19.1 5.5 20 6.4 20 7.5V10" stroke="#E0F2FE" stroke-width="1.7"/></svg>',
    'recruiter-matches': '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><polygon points="16,5 26,12 22,25 10,25 6,12" fill="rgba(56,189,248,0.22)" stroke="#7DD3FC" stroke-width="1.7" stroke-linejoin="round"/><circle cx="16" cy="16" r="3" fill="#E0F2FE"/></svg>',
    'drive-permissions': '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L25.5 8.5V15.5C25.5 21.5 21.5 25.8 16 27.5C10.5 25.8 6.5 21.5 6.5 15.5V8.5L16 4.5Z" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="#ECFDF5" stroke-width="1.8" stroke-linecap="round"/></svg>',

    // FX Engine icons
    command: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" stroke-width="1.75"/><path d="M16 16L22 10" stroke="#FEF3C7" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="16" r="2.5" fill="#FDE68A"/></svg>',
    markets: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 7V25M16 9V23M23 6V24" stroke="#94A3B8" stroke-width="1.4" stroke-linecap="round"/><rect x="7" y="12" width="4" height="8" rx="1" fill="#34D399"/><rect x="14" y="13" width="4" height="6" rx="1" fill="#F87171"/><rect x="21" y="9" width="4" height="9" rx="1" fill="#34D399"/></svg>',
    intelligence: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(56,189,248,0.24)" stroke="#7DD3FC" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    strategies: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M11 8L6 16L11 24M21 8L26 16L21 24M18 6L14 26" stroke="#C4B5FD" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    portfolio: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(245,158,11,0.22)" stroke="#FDE68A" stroke-width="1.75"/><path d="M4.5 13H27.5M18 19H23" stroke="#FEF3C7" stroke-width="1.65" stroke-linecap="round"/></svg>',
    ops: '<svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4.5L25.5 8.5V15.5C25.5 21.5 21.5 25.8 16 27.5C10.5 25.8 6.5 21.5 6.5 15.5V8.5L16 4.5Z" fill="rgba(16,185,129,0.24)" stroke="#6EE7B7" stroke-width="1.75" stroke-linejoin="round"/><path d="M12.5 16L15 18.5L20 13.5" stroke="#ECFDF5" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  // 5 Branded Animated Boot Loaders
  var BOOT_LOADERS = {
    gaia: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><g class="bc-anim-gaia-ring"><circle cx="32" cy="32" r="22" stroke="#34D399" stroke-width="2.2" stroke-dasharray="10 6"/><ellipse cx="32" cy="32" rx="22" ry="9" stroke="#A7F3D0" stroke-width="1.6"/></g><g class="bc-anim-gaia-core"><circle cx="32" cy="32" r="7" fill="rgba(16,185,129,0.35)" stroke="#6EE7B7" stroke-width="1.8"/><circle cx="32" cy="32" r="3" fill="#ECFDF5"/></g></svg></div><div class="bc-loader-label">GAIA Engine</div><div class="bc-loader-sub">Connecting operational telemetry…</div>',
    one: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><path class="bc-anim-one-bot" d="M12 42L32 53L52 42" stroke="#E6C987" stroke-width="2.4" stroke-linecap="round"/><path class="bc-anim-one-mid" d="M12 33L32 44L52 33" stroke="#A78BFA" stroke-width="2.6" stroke-linecap="round"/><path class="bc-anim-one-top" d="M32 13L52 24L32 35L12 24L32 13Z" fill="rgba(196,181,253,0.32)" stroke="#C4B5FD" stroke-width="2.4" stroke-linejoin="round"/></svg></div><div class="bc-loader-label">ONE Workspace</div><div class="bc-loader-sub">Hydrating Business OS layers…</div>',
    leadforge: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><path class="bc-anim-lf-outer" d="M35 9C43 17 46 25 46 34C46 43.5 39.2 53 32 55C24.8 53 18 43.5 18 34C18 29 19.6 24.4 22.4 20.6C23.2 24.6 26 27 28 27C28 19 31.2 13 35 9Z" fill="rgba(91,140,255,0.28)" stroke="#93C5FD" stroke-width="2.4" stroke-linejoin="round"/><path class="bc-anim-lf-inner" d="M32 47C35.6 45.6 38 42 38 38C38 34.8 36 32 33.4 30.4C32.6 34 30.4 35.6 28.6 35.6C27 37.6 26.4 39.6 26.8 42C27.6 44.8 29.6 46.4 32 47Z" fill="rgba(245,158,11,0.62)" stroke="#FDE68A" stroke-width="1.8"/></svg></div><div class="bc-loader-label">LeadForge CRM</div><div class="bc-loader-sub">Igniting lead discovery pipeline…</div>',
    applyos: '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="16" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" stroke-width="2"/><ellipse cx="32" cy="32" rx="16" ry="7" stroke="#7DD3FC" stroke-width="1.4" stroke-dasharray="3 3"/><ellipse cx="32" cy="32" rx="7" ry="16" stroke="#7DD3FC" stroke-width="1.4"/><g class="bc-anim-ao-orbit"><circle cx="32" cy="32" r="24" stroke="rgba(186,230,253,0.35)" stroke-width="1.5" stroke-dasharray="4 4"/><path d="M51 17L58 18L55 24.5" stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 21L57 18.5" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round"/></g></svg></div><div class="bc-loader-label">ApplyOS + HCE</div><div class="bc-loader-sub">Orbiting career & candidate graph…</div>',
    'fx-engine': '<div class="bc-loader-frame"><svg width="64" height="64" viewBox="0 0 64 64" fill="none"><rect x="10" y="14" width="44" height="36" rx="10" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" stroke-width="2.2"/><path class="bc-anim-fx-pulse" d="M18 39L26 29L34 34L45 22" stroke="#FEF3C7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle class="bc-anim-fx-pulse" cx="45" cy="22" r="3" fill="#FEF3C7"/></svg></div><div class="bc-loader-label">FX Engine</div><div class="bc-loader-sub">Validating 12-Gate execution telemetry…</div>'
  };

  function iconMarkup(name, size) {
    var sz = size === 'sm' ? ' bc-icon-sm' : size === 'lg' ? ' bc-icon-lg' : '';
    var svg = ICONS[name] || ICONS[appId] || ICONS.one;
    return '<span class="bc-icon-3d' + sz + '" aria-hidden="true">' + svg + '</span>';
  }

  // Register <bc-icon name="..." size="sm|md|lg"> custom element
  if (typeof customElements !== 'undefined' && !customElements.get('bc-icon')) {
    class BcIconElement extends HTMLElement {
      static get observedAttributes() { return ['name', 'size']; }
      connectedCallback() { this.render(); }
      attributeChangedCallback() { this.render(); }
      render() {
        var name = this.getAttribute('name') || appId;
        var size = this.getAttribute('size') || 'md';
        this.innerHTML = iconMarkup(name, size);
      }
    }
    customElements.define('bc-icon', BcIconElement);
  }

  function mountIcons(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-bc-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var name = el.getAttribute('data-bc-icon');
      if (!name) continue;
      if (el.getAttribute('data-bc-icon-rendered') === name) continue;
      var size = el.getAttribute('data-bc-size') || 'sm';
      el.innerHTML = iconMarkup(name, size);
      el.setAttribute('data-bc-icon-rendered', name);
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
  }

  function init() {
    injectBackdrop();
    mountIcons(document);
    if (typeof MutationObserver !== 'undefined' && document.body) {
      var timer = null;
      var obs = new MutationObserver(function () {
        if (timer) return;
        timer = setTimeout(function () {
          timer = null;
          mountIcons(document);
        }, 40);
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.BroCodeStudio = {
    version: '2.0.0',
    appId: appId,
    icon: iconMarkup,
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
