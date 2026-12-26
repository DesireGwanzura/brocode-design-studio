import type { ReactNode } from 'react'

export type Icon3DName =
  | 'one' | 'home' | 'focus' | 'chat' | 'people' | 'projects' | 'tasks'
  | 'crm' | 'docs' | 'finance' | 'calendar' | 'insights' | 'billing' | 'settings' | 'owner'

const SVGS: Record<Icon3DName, ReactNode> = {
  one: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 5L27 11L16 17L5 11L16 5Z" fill="rgba(196,181,253,0.34)" stroke="#C4B5FD" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M5 16.5L16 22.5L27 16.5" stroke="#A78BFA" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M5 21.5L16 27.5L27 21.5" stroke="#E6C987" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  home: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M6 14.5L16 6L26 14.5V25.5H19.5V19H12.5V25.5H6V14.5Z" fill="rgba(139,92,246,0.24)" stroke="#C4B5FD" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  ),
  focus: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="10" fill="rgba(139,92,246,0.22)" stroke="#C4B5FD" strokeWidth="1.75" />
      <circle cx="16" cy="16" r="5" stroke="#DDD6FE" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="2" fill="#F5F3FF" />
    </svg>
  ),
  chat: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M6 8.5C6 6.8 7.3 5.5 9 5.5H23C24.7 5.5 26 6.8 26 8.5V19.5C26 21.2 24.7 22.5 23 22.5H13.5L8 27V22.5H9C7.3 22.5 6 21.2 6 19.5V8.5Z" fill="rgba(139,92,246,0.26)" stroke="#C4B5FD" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="12" cy="14" r="1.4" fill="#FFF" /><circle cx="16" cy="14" r="1.4" fill="#FFF" /><circle cx="20" cy="14" r="1.4" fill="#FFF" />
    </svg>
  ),
  people: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="12.5" cy="11.5" r="4" fill="rgba(196,181,253,0.28)" stroke="#C4B5FD" strokeWidth="1.7" />
      <circle cx="21.5" cy="13" r="3" stroke="#A78BFA" strokeWidth="1.6" />
      <path d="M5.5 25C5.5 21 8.5 18.5 12.5 18.5C16.5 18.5 19.5 21 19.5 25M20 19.5C23 19.8 25.5 21.8 26 25" stroke="#C4B5FD" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  projects: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="5" y="6" width="6.5" height="20" rx="2.2" fill="rgba(139,92,246,0.28)" stroke="#C4B5FD" strokeWidth="1.6" />
      <rect x="13" y="6" width="6.5" height="14" rx="2.2" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" strokeWidth="1.6" />
      <rect x="21" y="6" width="6.5" height="17" rx="2.2" fill="rgba(230,201,135,0.22)" stroke="#E6C987" strokeWidth="1.6" />
    </svg>
  ),
  tasks: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="5.5" y="5.5" width="21" height="21" rx="5.5" fill="rgba(16,185,129,0.2)" stroke="#6EE7B7" strokeWidth="1.75" />
      <path d="M11 16.5L14.5 20L21.5 12.5" stroke="#ECFDF5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  crm: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M6 15L11.5 9.5L16 13.5L20.5 9.5L26 15L16 24.5L6 15Z" fill="rgba(139,92,246,0.24)" stroke="#C4B5FD" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  docs: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M8 5.5H19L24.5 11V26.5H8V5.5Z" fill="rgba(139,92,246,0.24)" stroke="#C4B5FD" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M18.5 5.5V11.5H24.5M12 16H20M12 20.5H18" stroke="#F5F3FF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  finance: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(230,201,135,0.22)" stroke="#E6C987" strokeWidth="1.75" />
      <circle cx="16" cy="16" r="3.5" stroke="#FAF0CA" strokeWidth="1.6" />
    </svg>
  ),
  calendar: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="5" y="7.5" width="22" height="19" rx="4.5" fill="rgba(139,92,246,0.22)" stroke="#C4B5FD" strokeWidth="1.75" />
      <path d="M5 13H27M11 4.5V9M21 4.5V9" stroke="#DDD6FE" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  insights: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 4.5L25.5 8.5V15.5C25.5 21.5 21.5 25.8 16 27.5C10.5 25.8 6.5 21.5 6.5 15.5V8.5L16 4.5Z" fill="rgba(16,185,129,0.22)" stroke="#6EE7B7" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12.5 16L15 18.5L20 13.5" stroke="#ECFDF5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  billing: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4.5" y="7.5" width="23" height="17" rx="4.5" fill="rgba(197,160,89,0.24)" stroke="#E6C987" strokeWidth="1.75" />
      <path d="M4.5 13H27.5M9 19H14" stroke="#FAF0CA" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  ),
  settings: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="9.5" fill="rgba(139,92,246,0.2)" stroke="#C4B5FD" strokeWidth="1.75" strokeDasharray="4 3" />
      <circle cx="16" cy="16" r="4" fill="rgba(245,243,255,0.28)" stroke="#F5F3FF" strokeWidth="1.6" />
    </svg>
  ),
  owner: (
    <svg width="19" height="19" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M5.5 22.5L8 10.5L13.5 15.5L16 8.5L18.5 15.5L24 10.5L26.5 22.5H5.5Z" fill="rgba(230,201,135,0.28)" stroke="#E6C987" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M6 25.5H26" stroke="#FAF0CA" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
}

export function Icon3D({ name, size = 'md' }: { name: Icon3DName; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'sm' ? 'bc-icon-3d bc-icon-sm' : size === 'lg' ? 'bc-icon-3d bc-icon-lg' : 'bc-icon-3d'
  return <span className={cls} aria-hidden="true">{SVGS[name]}</span>
}
