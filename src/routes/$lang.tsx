import { createFileRoute, Link, notFound, Outlet, useLocation } from '@tanstack/react-router'
import { Languages } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Logo } from '#/components/logo'
import { usePublicLang } from '#/components/public-cta'
import { LOCALE_NAMES } from '#/lib/messages'
import { PUBLIC_LOCALES, type PublicLocale } from '#/lib/public-pages'
import { ogLocaleAlternates } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'
import { useLoggedIn } from '#/lib/use-logged-in'
import { cn } from '#/lib/utils'

/** Public, prerendered marketing and content pages: `/es`, `/ca/stages`, `/en/plans/16-8`… */
export const Route = createFileRoute('/$lang')({
  ssr: true,
  beforeLoad: ({ params }) => {
    if (!PUBLIC_LOCALES.includes(params.lang as PublicLocale)) throw notFound()
  },
  component: PublicLayout,
})

function PublicLayout() {
  const lang = usePublicLang()
  const copy = SEO_COPY[lang]
  const { pathname } = useLocation()
  const subpath = pathname.replace(/^\/[a-z]{2}/, '').replace(/\/$/, '')
  const loggedIn = useLoggedIn()
  const navLink = 'text-muted-foreground no-underline hover:text-foreground'
  const langMenu = useCloseOnOutside()

  return (
    <div className="flex min-h-dvh flex-col">
      {ogLocaleAlternates(lang).map((locale) => (
        <meta key={locale} property="og:locale:alternate" content={locale} />
      ))}
      <header className="on-field px-6 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-4 md:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4">
          <Link
            to="/$lang"
            params={{ lang }}
            activeOptions={{ exact: true }}
            className="font-display text-3xl font-extrabold tracking-tight no-underline"
          >
            <Logo />
          </Link>
          <nav className="flex items-center gap-3 text-sm font-bold">
            {/* Plain links (no JS needed) so crawlers see every translation. */}
            <details ref={langMenu} className="relative">
              <summary
                aria-label={copy.nav.language}
                className={cn(navLink, 'flex cursor-pointer list-none items-center gap-1')}
              >
                <Languages className="size-4" aria-hidden />
                {LOCALE_NAMES[lang]}
              </summary>
              <ul className="absolute right-0 z-10 mt-2 flex min-w-40 flex-col rounded-xl bg-popover p-1.5 shadow-lg">
                {PUBLIC_LOCALES.map((l) => (
                  <li key={l}>
                    <a
                      href={`/${l}${subpath}`}
                      hrefLang={l}
                      lang={l}
                      aria-current={l === lang ? 'page' : undefined}
                      className={cn(
                        navLink,
                        'block rounded-lg px-3 py-2 hover:bg-muted',
                        l === lang && 'text-foreground',
                      )}
                    >
                      {LOCALE_NAMES[l]}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
            <Link
              to={loggedIn ? '/' : '/login'}
              className="btn-soft rounded-full px-4 py-2.5 no-underline"
            >
              {loggedIn ? copy.nav.openApp : SEO_COPY[lang].nav.start}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="on-bowl px-6 pt-12 pb-[max(2rem,env(safe-area-inset-bottom))] md:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
          <span className="font-display text-4xl font-extrabold tracking-tight">
            <Logo />
          </span>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 font-bold">
            <Link to="/$lang/plans" params={{ lang }} className={navLink}>
              {copy.nav.plans}
            </Link>
            <Link to="/$lang/stages" params={{ lang }} className={navLink}>
              {copy.nav.stages}
            </Link>
            <Link to="/$lang/calculator" params={{ lang }} className={navLink}>
              {copy.nav.calculator}
            </Link>
            <Link to="/$lang/faq" params={{ lang }} className={navLink}>
              {copy.nav.faq}
            </Link>
            <Link to="/$lang/about" params={{ lang }} className={navLink}>
              {copy.nav.about}
            </Link>
            <Link to="/$lang/privacy" params={{ lang }} className={navLink}>
              {copy.nav.privacy}
            </Link>
          </nav>
          <p className="max-w-3xl text-sm text-muted-foreground">{copy.disclaimer}</p>
        </div>
      </footer>
    </div>
  )
}

/** A <details> menu that closes on a click outside it or on Escape. */
function useCloseOnOutside() {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current
      if (!el?.open) return
      if (e instanceof KeyboardEvent) {
        if (e.key !== 'Escape') return
        el.open = false
        el.querySelector('summary')?.focus()
      } else if (!el.contains(e.target as Node)) el.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  return ref
}
