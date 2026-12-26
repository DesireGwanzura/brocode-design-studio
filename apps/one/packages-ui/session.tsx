import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { get, onApiError, post, type ApiError } from './api.ts'
import { Realtime } from './realtime.ts'

export type Plan = { id: string; name: string; tagline: string; priceMonthly: number; priceAnnual: number; currency: string; features: string[]; limits: Record<string, number>; isFree: boolean; trialDays: number }
export type Me = {
  id: string; email: string | null; phone: string | null; name: string; role: string; avatar: string | null
  accountId: string; accountRole: string; accountStatus: string; subscriptionStatus: string; mfaEnabled: boolean; emailVerified: boolean
  plan: { id: string; name: string; features: string[]; limits: Record<string, number>; isFree: boolean }
}
export type AppConfig = {
  product: string; name: string; signupRoles: string[]; needsOwnerSetup: boolean; devOutbox: boolean
  methods: { password: boolean; magicLink: boolean; emailOtp: boolean; phoneOtp: boolean; demo: boolean; oauth: string[] }
  requiresEmailVerification: boolean
  plans: Plan[]; turn: RTCIceServer[]
}

type Ctx = {
  config: AppConfig | null; me: Me | null; loading: boolean; rt: Realtime
  refresh: () => Promise<void>; logout: () => Promise<void>; setMe: (m: Me | null) => void
  can: (feature: string) => boolean; upgradeReason: ApiError | null; clearUpgrade: () => void
}
const SessionCtx = createContext<Ctx | null>(null)
export const useSession = () => {
  const c = useContext(SessionCtx)
  if (!c) throw new Error('useSession outside SessionProvider')
  return c
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)
  const [upgradeReason, setUpgrade] = useState<ApiError | null>(null)
  const rt = useMemo(() => new Realtime(), [])

  const refresh = useCallback(async () => {
    const [c, m] = await Promise.all([get<AppConfig>('/api/config'), get<{ me: Me | null }>('/api/me')])
    setConfig(c)
    setMe(m.me)
  }, [])

  useEffect(() => { refresh().finally(() => setLoading(false)) }, [refresh])
  useEffect(() => {
    if (!me || (config?.requiresEmailVerification && me.email && !me.emailVerified)) return
    void get<AppConfig>('/api/config').then(setConfig, (error: Error) => {
      console.error('Could not refresh call configuration', error)
    })
    rt.connect()
    return () => rt.close()
  }, [me?.id, me?.emailVerified, config?.requiresEmailVerification, rt])
  useEffect(() => onApiError((e) => {
    if (e.code === 'upgrade_required' || e.code === 'limit_reached') setUpgrade(e)
    if (e.code === 'blocked') setMe((m) => (m ? { ...m, accountStatus: 'blocked' } : m))
    if (e.status === 401 && e.code === 'unauthenticated') setMe(null)
  }), [])
  useEffect(() => rt.on('error', (m) => {
    if (m.code === 'blocked') setMe((current) => current ? { ...current, accountStatus: 'blocked' } : current)
    if (m.code === 'unauthenticated') setMe(null)
  }), [rt])

  const value: Ctx = {
    config, me, loading, rt, refresh, setMe,
    logout: async () => { await post('/api/auth/logout'); rt.close(); setMe(null) },
    can: (f) => !!me && (me.plan.features.includes('*') || me.plan.features.includes(f)),
    upgradeReason, clearUpgrade: () => setUpgrade(null),
  }
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>
}
