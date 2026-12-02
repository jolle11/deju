import { createFileRoute, Link } from '@tanstack/react-router'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PLANS } from '#/lib/plans'
import { asLocale } from '#/lib/public-lang'
import { PLAN_SLUGS } from '#/lib/public-pages'
import { breadcrumbLd, seoHead } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'

export const Route = createFileRoute('/$lang/plans/')({
  ssr: true,
  head: ({ params }) => {
    const lang = asLocale(params.lang)
    const copy = SEO_COPY[lang]
    return seoHead({
      lang,
      subpath: '/plans',
      title: copy.plans.title,
      description: copy.plans.description,
      jsonLd: [
        breadcrumbLd([
          { name: 'Deju', path: `/${lang}` },
          { name: copy.nav.plans, path: `/${lang}/plans` },
        ]),
      ],
    })
  },
  component: Plans,
})

function Plans() {
  const lang = usePublicLang()
  const copy = SEO_COPY[lang].plans
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-extrabold tracking-tight lg:text-6xl">
          {copy.h1}
        </h1>
        <p className="text-lg text-muted-foreground lg:max-w-2xl">{copy.intro}</p>
      </header>
      <ul className="flex flex-col gap-3">
        {PLAN_SLUGS.map((slug, i) => (
          <li key={slug}>
            <Link
              to="/$lang/plans/$plan"
              params={{ lang, plan: slug }}
              className="flex flex-col gap-2 rounded-2xl border border-input p-5 text-foreground no-underline hover:bg-muted"
            >
              <h2 className="font-display text-2xl font-extrabold">
                {copy.items[slug].name}{' '}
                <span className="text-base font-bold text-muted-foreground">
                  · {copy.fastLabel}: {PLANS[i].fastHours} · {copy.windowLabel}:{' '}
                  {PLANS[i].windowHours}
                </span>
              </h2>
              <p className="text-muted-foreground">{copy.items[slug].summary}</p>
            </Link>
          </li>
        ))}
      </ul>
      <StartCta label={copy.cta} className="self-start" />
    </article>
  )
}
