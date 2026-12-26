import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { post } from './api.ts'
import { useSession, type Me } from './session.tsx'
import { cx, Field, useAction } from './primitives.tsx'

const ERRORS: Record<string, string> = {
  link_expired: 'That sign-in link has expired or was already used. Request a new one.',
  oauth_state: 'Sign-in took too long. Please try again.',
  oauth_failed: "We couldn't complete sign-in with that provider.",
  oauth_config: 'That sign-in provider is not fully configured yet.',
  email_in_use: 'That email already has an account. Sign in with your password or magic link, then link the provider.',
}

const GOOGLE_SVG = (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="k-auth-google-icon">
    <path fill="var(--auth-google-blue)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="var(--auth-google-green)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="var(--auth-google-yellow)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="var(--auth-google-red)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
)

type Mode = 'code' | 'signin' | 'signup' | 'magic' | 'phone' | 'mfa' | 'setup'

export type AuthBrand = { logo: ReactNode; name: string; tagline: string; highlights: { icon: string; title: string; text: string }[]; roleLabels?: Record<string, string> }

export function AuthScreen({ brand }: { brand: AuthBrand }) {
  const { config, setMe } = useSession()
  const params = new URLSearchParams(location.search)
  const [mode, setMode] = useState<Mode>(location.pathname === '/setup' && config?.needsOwnerSetup ? 'setup' : params.get('mfa') ? 'mfa' : 'code')
  const [error, setError] = useState(ERRORS[params.get('auth_error') ?? ''] ?? '')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', code: '', token: '', role: config?.signupRoles[0] ?? '' })
  const [codeStep, setCodeStep] = useState<'email' | 'verify'>('email')
  const [codeProvider, setCodeProvider] = useState<'workos' | 'local'>('workos')
  const [localChallengeId, setLocalChallengeId] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [showMoreMethods, setShowMoreMethods] = useState(false)
  const { busy, run } = useAction()
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const roles = config?.signupRoles ?? []
  const label = (r: string) => brand.roleLabels?.[r] ?? r[0].toUpperCase() + r.slice(1)

  const hasWorkOs = Boolean(config?.methods.oauth.includes('workos'))
  const googleHref = hasWorkOs || !config?.methods.oauth.includes('google')
    ? `/auth/workos/login?provider=GoogleOAuth${form.role ? `&role=${form.role}` : ''}`
    : `/api/auth/oauth/google/start${form.role ? `?role=${form.role}` : ''}`
  const ssoHref = `/auth/workos/login${form.role ? `?role=${form.role}` : ''}`

  useEffect(() => { if (params.get('auth_error') || params.get('mfa')) history.replaceState(null, '', location.pathname) }, [])

  const done = (r: { mfa?: boolean; me?: Me }) => {
    if (r.mfa) { setMode('mfa'); setNotice('Enter the 6-digit code from your authenticator app.'); return }
    if (r.me) { if (location.pathname === '/setup') history.replaceState(null, '', '/'); setMe(r.me) }
  }
  const submit = (fn: () => Promise<unknown>) => async (e: FormEvent) => {
    e.preventDefault()
    setError(''); setNotice('')
    try { await fn() } catch (err) { setError((err as Error).message) }
  }

  const resetToCode = () => {
    setMode('code')
    setCodeStep('email')
    setLocalChallengeId('')
    setForm((f) => ({ ...f, code: '' }))
    setError('')
    setNotice('')
  }

  const roleRow = roles.length > 1 && (
    <div className="k-role-pick" role="radiogroup" aria-label="I am a">
      {roles.map((r) => (
        <button type="button" key={r} role="radio" aria-checked={form.role === r} className={cx('k-chip k-auth-chip', form.role === r && 'is-active')} onClick={() => setForm((f) => ({ ...f, role: r }))}>{label(r)}</button>
      ))}
    </div>
  )

  return (
    <div className="k-auth">
      <aside className="k-auth-hero">
        <div className="k-auth-hero-top">
          <div className="k-auth-brand">{brand.logo}<span>{brand.name}</span></div>
          <h1>{brand.tagline}</h1>
          <ul className="k-auth-highlights">
            {brand.highlights.map((h) => (
              <li key={h.title}>
                <span aria-hidden="true">{h.icon}</span>
                <div><strong>{h.title}</strong><p>{h.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="k-auth-hero-foot">
          {config?.methods.demo && (
            <button
              type="button"
              className="k-btn k-auth-demo-btn"
              disabled={busy}
              onClick={() => run(async () => done(await post('/api/auth/demo', { role: form.role || undefined })))}
            >
              Explore the demo{form.role && roles.length > 1 ? ` as ${label(form.role)}` : ''}
            </button>
          )}
          <span className="k-auth-ecosystem-tag">BroCode Intellect Ecosystem</span>
        </div>
        <div className="k-auth-orb" aria-hidden="true" />
      </aside>

      <main className="k-auth-panel">
        <div className="k-auth-card">
          {mode === 'setup' ? (
            <>
              <div className="k-auth-card-head">
                <span className="k-auth-app-badge">{brand.name}</span>
                <h2>Claim owner access</h2>
                <p className="k-auth-subtitle">Paste the one-time setup token printed in the server console. This account controls pricing, billing, keys and every user.</p>
              </div>
              <form onSubmit={submit(async () => done(await run(() => post('/api/auth/setup-owner', form)) ?? {}))} className="k-stack">
                <Field label="Setup token"><input required value={form.token} onChange={set('token')} autoComplete="off" /></Field>
                <Field label="Your name"><input required value={form.name} onChange={set('name')} autoComplete="name" /></Field>
                <Field label="Email"><input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                <Field label="Password" hint="10+ characters, mix letters with numbers or symbols"><input required type="password" minLength={10} value={form.password} onChange={set('password')} autoComplete="new-password" /></Field>
                <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>Become the owner</button>
              </form>
            </>
          ) : mode === 'mfa' ? (
            <>
              <div className="k-auth-card-head">
                <span className="k-auth-app-badge">{brand.name}</span>
                <h2>Two-step verification</h2>
                <p className="k-auth-subtitle">Enter the 6-digit code from your authenticator app.</p>
              </div>
              <form onSubmit={submit(async () => done(await post('/api/auth/mfa', { code: form.code })))} className="k-stack">
                <Field label="Authenticator code"><input className="k-otp" required inputMode="numeric" pattern="\d{6}" maxLength={6} value={form.code} onChange={set('code')} autoComplete="one-time-code" autoFocus /></Field>
                <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>Verify</button>
                <button type="button" className="k-auth-text-link" onClick={resetToCode}>Back to sign in</button>
              </form>
            </>
          ) : (
            <>
              <div className="k-auth-card-head">
                <span className="k-auth-app-badge">{brand.name}</span>
                <h2>{mode === 'signup' ? 'Create account' : 'Sign in'}</h2>
              </div>

              {mode === 'code' && (
                <form
                  onSubmit={submit(async () => {
                    if (codeStep === 'email') {
                      const r = await post<{ ok: boolean; provider?: string; fallbackToLocalOtp?: boolean; message?: string }>(
                        '/auth/workos/magic/start',
                        { email: form.email, role: form.role || undefined }
                      )
                      if (r.fallbackToLocalOtp) {
                        const local = await post<{ challengeId: string; message: string }>(
                          '/api/auth/email-otp/start',
                          { email: form.email, role: form.role || undefined }
                        )
                        setCodeProvider('local')
                        setLocalChallengeId(local.challengeId)
                        setCodeStep('verify')
                        setNotice(local.message)
                      } else {
                        setCodeProvider('workos')
                        setLocalChallengeId('')
                        setCodeStep('verify')
                        setNotice(r.message ?? 'We sent a 6-digit one-time code to your email.')
                      }
                    } else if (codeProvider === 'local' && localChallengeId) {
                      done(await post('/api/auth/email-otp/verify', { challengeId: localChallengeId, code: form.code }))
                    } else {
                      done(await post('/auth/workos/magic/verify', { email: form.email, code: form.code, role: form.role || undefined }))
                    }
                  })}
                  className="k-stack"
                >
                  {codeStep === 'email' ? (
                    <>
                      <Field label="Email">
                        <input
                          required
                          type="email"
                          placeholder="Your email address"
                          value={form.email}
                          onChange={set('email')}
                          autoComplete="email"
                          autoFocus
                        />
                      </Field>
                      {roleRow}
                      <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>
                        Continue with one-time code
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="k-auth-subtitle">Enter the 6-digit code sent to <strong>{form.email}</strong></p>
                      <Field label="One-time code">
                        <input
                          className="k-otp"
                          required
                          inputMode="numeric"
                          pattern="\d{6}"
                          maxLength={6}
                          placeholder="000000"
                          autoComplete="one-time-code"
                          value={form.code}
                          onChange={set('code')}
                          autoFocus
                        />
                      </Field>
                      <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>
                        Verify &amp; sign in
                      </button>
                      <button type="button" className="k-auth-text-link" onClick={() => { setCodeStep('email'); setLocalChallengeId(''); setForm((f) => ({ ...f, code: '' })); setError(''); setNotice('') }}>
                        Use a different email
                      </button>
                    </>
                  )}
                </form>
              )}

              {mode === 'signin' && (
                <form onSubmit={submit(async () => done(await post('/api/auth/login', { email: form.email, password: form.password })))} className="k-stack">
                  <Field label="Email"><input required type="email" placeholder="Your email address" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                  <Field label="Password"><input required type="password" placeholder="Your password" value={form.password} onChange={set('password')} autoComplete="current-password" /></Field>
                  <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>Sign in</button>
                </form>
              )}

              {mode === 'signup' && (
                <form onSubmit={submit(async () => done(await post('/api/auth/signup', { name: form.name, email: form.email, password: form.password, role: form.role || undefined })))} className="k-stack">
                  {roleRow}
                  <Field label="Full name"><input required placeholder="Your full name" value={form.name} onChange={set('name')} autoComplete="name" /></Field>
                  <Field label="Email"><input required type="email" placeholder="Your email address" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                  <Field label="Password" hint="10+ characters, mix letters with numbers or symbols"><input required type="password" minLength={10} placeholder="Create a password" value={form.password} onChange={set('password')} autoComplete="new-password" /></Field>
                  <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>Create account</button>
                  <p className="k-auth-fine">By continuing you agree to the Terms and Privacy Policy. We process your data under POPIA.</p>
                </form>
              )}

              {mode === 'magic' && (
                <form onSubmit={submit(async () => { const r = await post<{ message: string }>('/api/auth/magic/start', { email: form.email, role: form.role || undefined }); setNotice(r.message) })} className="k-stack">
                  <Field label="Email" hint="We'll email you a one-time link. No password needed."><input required type="email" placeholder="Your email address" value={form.email} onChange={set('email')} autoComplete="email" /></Field>
                  <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>Email me a link</button>
                </form>
              )}

              {mode === 'phone' && (
                <form onSubmit={submit(async () => {
                  if (!otpSent) { const r = await post<{ message: string }>('/api/auth/otp/start', { phone: form.phone }); setOtpSent(true); setNotice(r.message) }
                  else done(await post('/api/auth/otp/verify', { phone: form.phone, code: form.code, role: form.role || undefined }))
                })} className="k-stack">
                  <Field label="Mobile number"><input required type="tel" placeholder="+27 82 123 4567" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/[\s()-]/g, '') }))} autoComplete="tel" disabled={otpSent} /></Field>
                  {otpSent && <Field label="6-digit code"><input className="k-otp" required inputMode="numeric" pattern="\d{6}" maxLength={6} value={form.code} onChange={set('code')} autoComplete="one-time-code" autoFocus /></Field>}
                  <button className="k-btn k-auth-primary-btn k-btn-block" disabled={busy}>{otpSent ? 'Verify & continue' : 'Send code'}</button>
                  {otpSent && <button type="button" className="k-auth-text-link" onClick={() => { setOtpSent(false); setForm((f) => ({ ...f, code: '' })) }}>Use a different number</button>}
                </form>
              )}

              {error && <p className="k-alert k-auth-alert-err" role="alert">{error}</p>}
              {notice && <p className="k-alert k-auth-alert-ok">{notice}{config?.devOutbox && <><br /><small>Dev mode: messages appear in the server console and the owner's Outbox until email/SMS keys are added.</small></>}</p>}

              <div className="k-auth-divider" aria-hidden="true"><span>OR</span></div>

              <div className="k-oauth">
                <a className="k-btn k-auth-google-btn k-btn-block" href={googleHref}>
                  {GOOGLE_SVG}
                  <span>Continue with Google</span>
                </a>
                {config?.methods.oauth.filter((o) => o !== 'workos' && o !== 'google').map((o) => (
                  <a key={o} className="k-btn k-auth-secondary-btn k-btn-block" href={`/api/auth/oauth/${o}/start${form.role ? `?role=${form.role}` : ''}`}>
                    <span>Continue with {o[0].toUpperCase() + o.slice(1)}</span>
                  </a>
                ))}
              </div>

              <div className="k-auth-footer">
                <p className="k-auth-footer-row">
                  {mode === 'signup' ? (
                    <>Already have an account? <button type="button" className="k-auth-text-link" onClick={resetToCode}>Sign in</button></>
                  ) : (
                    <>Don't have an account? <button type="button" className="k-auth-text-link" onClick={() => { setMode('signup'); setError(''); setNotice('') }}>Sign up</button></>
                  )}
                </p>
                <a className="k-auth-sso-link" href={ssoHref}>Continue with BroCode Profile (SSO)</a>
                <button type="button" className="k-auth-more-toggle" onClick={() => setShowMoreMethods((v) => !v)}>
                  {showMoreMethods ? 'Hide other methods' : 'Use password or another method'}
                </button>
                {showMoreMethods && (
                  <div className="k-auth-more-tabs" role="tablist" aria-label="Additional sign-in methods">
                    {(['code', 'signin', 'magic', 'phone'] as const).map((m) => (
                      <button
                        type="button"
                        key={m}
                        role="tab"
                        aria-selected={mode === m}
                        className={cx(mode === m && 'is-active')}
                        onClick={() => { setMode(m); setCodeStep('email'); setError(''); setNotice('') }}
                      >
                        {{ code: 'Code', signin: 'Password', magic: 'Link', phone: 'Phone' }[m]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
