import type { ReactNode } from 'react'

export type Icon3DName =
  | 'gaia' | 'overview' | 'journeys' | 'incidents' | 'rules' | 'sources'
  | 'webhooks' | 'explorer' | 'chat' | 'docs' | 'billing' | 'account'
  | 'owner' | 'drive' | 'bolt' | 'brain' | 'one' | 'leadforge' | 'applyos' | 'fxengine'

const SVGS: Record<Icon3DName, ReactNode> = {
  gaia: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="10.5" fill="rgba(16,185,129,0.24)" stroke="#34D399" strokeWidth="1.75" />
      <ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" strokeWidth="1.35" />
      <circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.2" />
    </svg>
  ),
  overview: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="10.5" fill="rgba(16,185,129,0.24)" stroke="#34D399" strokeWidth="1.75" />
      <ellipse cx="16" cy="16" rx="10.5" ry="4.5" stroke="#A7F3D0" strokeWidth="1.35" />
      <circle cx="16" cy="16" r="2.7" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.2" />
    </svg>
  ),
  journeys: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="10.5" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth="1.75" />
      <path d="M21 11L18.2 18.2L11 21L13.8 13.8L21 11Z" fill="rgba(224,242,254,0.34)" stroke="#E0F2FE" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  incidents: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 5.5L27 24.5H5L16 5.5Z" fill="rgba(248,113,113,0.26)" stroke="#FCA5A5" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M16 12.5V18" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="16" cy="21.5" r="1.3" fill="#FFFFFF" />
    </svg>
  ),
  rules: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="9.5" fill="rgba(245,158,11,0.2)" stroke="#FBBF24" strokeWidth="1.75" strokeDasharray="4 3" />
      <circle cx="16" cy="16" r="4" fill="rgba(254,243,199,0.28)" stroke="#FEF3C7" strokeWidth="1.6" />
    </svg>
  ),
  sources: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="3" fill="#6EE7B7" />
      <path d="M11.5 11.5A6.5 6.5 0 0 0 11.5 20.5M20.5 11.5A6.5 6.5 0 0 1 20.5 20.5M8 8A11.3 11.3 0 0 0 8 24M24 8A11.3 11.3 0 0 1 24 24" stroke="#34D399" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  webhooks: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M13 19L19 13M10.5 15.5L8.5 17.5A4.2 4.2 0 1 0 14.5 23.5L16.5 21.5M21.5 16.5L23.5 14.5A4.2 4.2 0 1 0 17.5 8.5L15.5 10.5" stroke="#C4B5FD" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  explorer: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="14.5" cy="14.5" r="7.5" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" strokeWidth="1.75" />
      <path d="M20.2 20.2L26 26" stroke="#ECFDF5" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  chat: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M6 8.5C6 6.8 7.3 5.5 9 5.5H23C24.7 5.5 26 6.8 26 8.5V19.5C26 21.2 24.7 22.5 23 22.5H13.5L8 27V22.5H9C7.3 22.5 6 21.2 6 19.5V8.5Z" fill="rgba(139,92,246,0.25)" stroke="#C4B5FD" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="12" cy="14" r="1.4" fill="#FFF" /><circle cx="16" cy="14" r="1.4" fill="#FFF" /><circle cx="20" cy="14" r="1.4" fill="#FFF" />
    </svg>
  ),
  docs: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M8 5.5H19L24.5 11V26.5H8V5.5Z" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M18.5 5.5V11.5H24.5M12 16H20M12 20.5H18" stroke="#ECFDF5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  billing: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(197,160,89,0.24)" stroke="#E6C987" strokeWidth="1.75" />
      <path d="M4.5 13H27.5M9 19H14" stroke="#FAF0CA" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  ),
  account: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="11.5" r="4.8" fill="rgba(110,231,183,0.24)" stroke="#6EE7B7" strokeWidth="1.75" />
      <path d="M7.5 25.5C7.5 21.2 11.2 18.5 16 18.5C20.8 18.5 24.5 21.2 24.5 25.5" stroke="#6EE7B7" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  owner: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M5.5 22.5L8 10.5L13.5 15.5L16 8.5L18.5 15.5L24 10.5L26.5 22.5H5.5Z" fill="rgba(230,201,135,0.28)" stroke="#E6C987" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M6 25.5H26" stroke="#FAF0CA" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  drive: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 4L26 8V15.5C26 21.8 21.8 26.2 16 28C10.2 26.2 6 21.8 6 15.5V8L16 4Z" fill="rgba(230,201,135,0.24)" stroke="#E6C987" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12.5 16L15 18.5L20 13.5" stroke="#FAF0CA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  bolt: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M17.5 4L7.5 17.5H15.5L14 28L24.5 14.5H16.5L17.5 4Z" fill="rgba(16,185,129,0.26)" stroke="#6EE7B7" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  brain: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 4.5L19 13L27.5 16L19 19L16 27.5L13 19L4.5 16L13 13L16 4.5Z" fill="rgba(110,231,183,0.28)" stroke="#6EE7B7" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  one: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 5L27 11L16 17L5 11L16 5Z" fill="rgba(196,181,253,0.34)" stroke="#C4B5FD" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M5 16.5L16 22.5L27 16.5" stroke="#A78BFA" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M5 21.5L16 27.5L27 21.5" stroke="#E6C987" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  leadforge: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M17.5 4.5C21.5 8.5 23 12.5 23 17C23 21.8 19.6 26.5 16 27.5C12.4 26.5 9 21.8 9 17C9 14.5 9.8 12.2 11.2 10.3C11.6 12.3 13 13.5 14 13.5C14 9.5 15.6 6.5 17.5 4.5Z" fill="rgba(91,140,255,0.28)" stroke="#93C5FD" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M16 23.5C17.8 22.8 19 21 19 19C19 17.4 18 16 16.7 15.2C16.3 17 15.2 17.8 14.3 17.8C13.5 18.8 13.2 19.8 13.4 21C13.8 22.4 14.8 23.2 16 23.5Z" fill="rgba(230,201,135,0.52)" stroke="#FAF0CA" strokeWidth="1.2" />
    </svg>
  ),
  applyos: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="10.5" fill="rgba(56,189,248,0.25)" stroke="#38BDF8" strokeWidth="1.75" />
      <circle cx="16" cy="16" r="5.5" stroke="#BAE6FD" strokeWidth="1.4" strokeDasharray="2.5 2.5" />
      <path d="M16 16L22.5 9.5M22.5 9.5H18.5M22.5 9.5V13.5" stroke="#E0F2FE" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  ),
  fxengine: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4.5" y="6.5" width="23" height="19" rx="5.5" fill="rgba(245,158,11,0.22)" stroke="#FBBF24" strokeWidth="1.75" />
      <path d="M9.5 19.5L13.5 14.5L17.2 17L22.5 11.5" stroke="#FEF3C7" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="22.5" cy="11.5" r="1.7" fill="#FEF3C7" />
    </svg>
  ),
}

export function Icon3D({ name, size = 'md' }: { name: Icon3DName; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'sm' ? 'bc-icon-3d bc-icon-sm' : size === 'lg' ? 'bc-icon-3d bc-icon-lg' : 'bc-icon-3d'
  return <span className={cls} aria-hidden="true">{SVGS[name]}</span>
}
