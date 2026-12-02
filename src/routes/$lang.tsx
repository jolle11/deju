import { createFileRoute, Link, notFound, Outlet, useLocation } from '@tanstack/react-router'
import { usePublicLang } from '#/components/public-cta'
import { LOCALE_NAMES } from '#/lib/messages'
import { PUBLIC_LOCALES, type PublicLocale } from '#/lib/public-pages'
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

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-10 px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:max-w-5xl lg:px-12 lg:pt-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/$lang"
          params={{ lang }}
          activeOptions={{ exact: true }}
          className="font-display text-3xl font-extrabold tracking-tight text-foreground no-underline"
        >
          Deju
        </Link>
        <nav aria-label={copy.nav.language} className="flex items-center gap-3 text-sm font-bold">
          {PUBLIC_LOCALES.map((l) => (
            <a
              key={l}
              href={`/${l}${subpath}`}
              hrefLang={l}
              lang={l}
              aria-current={l === lang ? 'page' : undefined}
              className={cn(navLink, l === lang && 'text-foreground underline underline-offset-4')}
            >
              {LOCALE_NAMES[l]}
            </a>
          ))}
          <Link
            to={loggedIn ? '/' : '/login'}
            className="rounded-full border border-input px-4 py-2 text-foreground no-underline hover:bg-muted"
          >
            {loggedIn ? copy.nav.openApp : SEO_COPY[lang].nav.start}
          </Link>
        </nav>
      </header>

      <main className="flex flex-1 flex-col gap-12">
        <Outlet />
      </main>

      <footer className="mt-auto flex flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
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
        <p className="text-xs">{copy.disclaimer}</p>
        <span className="font-display font-bold">Deju</span>
      </footer>
    </div>
  )
}
