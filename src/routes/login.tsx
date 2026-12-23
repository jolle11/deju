import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Bowl } from '#/components/bowl'
import { Logo } from '#/components/logo'
import { QuickPrefs } from '#/components/quick-prefs'
import { isLoggedIn, pb } from '#/lib/pb'
import { useI18n } from '#/lib/preferences'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    if (isLoggedIn()) throw redirect({ to: '/' })
  },
  validateSearch: (search: Record<string, unknown>): { mode?: 'signup' } =>
    search.mode === 'signup' ? { mode: 'signup' } : {},
  component: Login,
})

function Login() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const search = Route.useSearch()
  const [mode, setMode] = useState<'login' | 'signup'>(search.mode ?? 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signup') {
        await pb.collection('users').create({ email, password, passwordConfirm: password })
      }
      await pb.collection('users').authWithPassword(email, password)
      navigate({ to: '/' })
    } catch {
      setError(mode === 'login' ? t('login.invalid') : t('login.signupError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="on-field grid min-h-dvh grid-rows-[1fr_auto] md:grid-cols-2 md:grid-rows-1">
      <QuickPrefs className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-4 z-10 max-md:left-4 max-md:justify-end" />
      <div className="flex items-end justify-center overflow-hidden px-10 pt-24 md:items-center md:pt-0">
        <Bowl
          food="waiting"
          progress={0.5}
          bar={false}
          className="max-w-xs max-md:-mb-24 md:max-w-md"
        />
      </div>
      <div className="surface z-0 flex flex-col justify-center gap-6 !rounded-b-none px-6 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] md:!rounded-none md:px-12">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
          <div>
            <Link to="/welcome" className="no-underline">
              <h1 className="font-display text-5xl font-extrabold tracking-tight">
                <Logo />
              </h1>
            </Link>
            <p className="mt-2 text-lg text-muted-foreground">{t('login.tagline')}</p>
          </div>
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              autoComplete="email"
              placeholder={t('login.email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-2xl border border-input bg-muted px-4 py-3.5"
            />
            <input
              type="password"
              required
              minLength={8}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder={t('login.password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-2xl border border-input bg-muted px-4 py-3.5"
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground disabled:opacity-50"
            >
              {mode === 'login' ? t('login.submit') : t('login.signup')}
            </button>
          </form>
          <button
            type="button"
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-sm text-muted-foreground underline"
          >
            {mode === 'login' ? t('login.toSignup') : t('login.toLogin')}
          </button>
        </div>
      </div>
    </main>
  )
}
