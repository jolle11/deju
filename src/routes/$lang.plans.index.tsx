import { createFileRoute, Link } from '@tanstack/react-router'
import { DayBar } from '#/components/bowl'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PublicPage } from '#/components/public-page'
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
    <PublicPage title={copy.h1} intro={copy.intro}>
      <ul className="flex flex-col gap-4">
        {PLAN_SLUGS.map((slug, i) => (
          <li key={slug}>
            <Link
              to="/$lang/plans/$plan"
              params={{ lang, plan: slug }}
              className="surface grid gap-x-8 gap-y-4 p-6 no-underline hover:bg-muted md:grid-cols-[12rem_1fr] md:items-center"
            >
              <h2 className="font-display text-5xl leading-none font-extrabold tracking-tight">
                {copy.items[slug].name}
              </h2>
              <div className="flex flex-col gap-3">
                <DayBar fastHours={PLANS[i].fastHours} windowHours={PLANS[i].windowHours} />
                <p className="flex flex-wrap justify-between gap-x-6 text-sm font-bold">
                  <span>
                    {copy.fastLabel}: {PLANS[i].fastHours}
                  </span>
                  <span>
                    {copy.windowLabel}: {PLANS[i].windowHours}h
                  </span>
                </p>
                <p className="text-muted-foreground">{copy.items[slug].summary}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <StartCta label={copy.cta} className="self-start" />
    </PublicPage>
  )
}
