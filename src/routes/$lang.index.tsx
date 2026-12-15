import { createFileRoute, Link } from '@tanstack/react-router'
import { BellRing, ChartNoAxesColumn, Flame, Timer } from 'lucide-react'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PLANS } from '#/lib/plans'
import { translator } from '#/lib/preferences'
import { asLocale } from '#/lib/public-lang'
import { PLAN_SLUGS, PUBLIC_LOCALES } from '#/lib/public-pages'
import { absoluteUrl, seoHead } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'
import { ZONES } from '#/lib/zones'

export const Route = createFileRoute('/$lang/')({
  ssr: true,
  head: ({ params }) => {
    const lang = asLocale(params.lang)
    const copy = SEO_COPY[lang]
    return seoHead({
      lang,
      subpath: '',
      title: copy.landing.title,
      description: copy.landing.description,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Deju',
          url: absoluteUrl(`/${lang}`),
          description: copy.landing.description,
          applicationCategory: 'HealthApplication',
          operatingSystem: 'Web, iOS, Android',
          inLanguage: [...PUBLIC_LOCALES],
          image: absoluteUrl('/icon-512.png'),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        },
      ],
    })
  },
  component: Landing,
})

const FEATURES = [
  { Icon: Timer, title: 'welcome.f1.title', desc: 'welcome.f1.desc' },
  { Icon: Flame, title: 'welcome.f2.title', desc: 'welcome.f2.desc' },
  { Icon: ChartNoAxesColumn, title: 'welcome.f3.title', desc: 'welcome.f3.desc' },
  { Icon: BellRing, title: 'welcome.f4.title', desc: 'welcome.f4.desc' },
] as const

function Landing() {
  const lang = usePublicLang()
  const t = translator(lang)
  const copy = SEO_COPY[lang]

  return (
    <>
      <section className="flex flex-col justify-center gap-8 lg:py-16">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-5xl font-extrabold tracking-tight lg:text-7xl">
            {t('welcome.title')}
          </h1>
          <p className="text-lg text-muted-foreground lg:max-w-xl">{t('welcome.subtitle')}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <StartCta />
          <Link
            to="/login"
            className="rounded-full border border-input px-8 py-4 text-center text-lg font-extrabold text-foreground no-underline hover:bg-muted"
          >
            {t('welcome.login')}
          </Link>
        </div>
      </section>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ Icon, title, desc }) => (
          <li key={title} className="flex flex-col gap-2 rounded-2xl border border-input p-4">
            <Icon className="size-6 text-[var(--lagoon)]" strokeWidth={2.25} aria-hidden="true" />
            <h2 className="font-display text-lg font-extrabold">{t(title)}</h2>
            <p className="text-sm text-muted-foreground">{t(desc)}</p>
          </li>
        ))}
      </ul>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-3xl font-extrabold">{copy.landing.plansTitle}</h2>
        <p className="text-muted-foreground">{copy.landing.plansIntro}</p>
        <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PLAN_SLUGS.map((slug, i) => (
            <li key={slug}>
              <Link
                to="/$lang/plans/$plan"
                params={{ lang, plan: slug }}
                className="flex h-full flex-col gap-1 rounded-2xl border border-input p-4 text-foreground no-underline hover:bg-muted"
              >
                <span className="font-display text-2xl font-extrabold">
                  {copy.plans.items[slug].name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {PLANS[i].fastHours}h / {PLANS[i].windowHours}h
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-3xl font-extrabold">{copy.landing.stagesTitle}</h2>
        <p className="text-muted-foreground">{copy.landing.stagesIntro}</p>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ZONES.map((z) => (
            <li key={z.id} className="flex flex-col gap-1 rounded-2xl border border-input p-4">
              <span className="text-sm font-bold" style={{ color: z.color }}>
                {copy.stages.fromHours(z.fromHours)}
              </span>
              <h3 className="font-display text-lg font-extrabold">{t(`zone.${z.id}`)}</h3>
              <p className="text-sm text-muted-foreground">{t(`zone.${z.id}.desc`)}</p>
            </li>
          ))}
        </ol>
        <Link to="/$lang/stages" params={{ lang }} className="font-bold">
          {copy.nav.stages} →
        </Link>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-3xl font-extrabold">{copy.landing.toolsTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            to="/$lang/calculator"
            params={{ lang }}
            className="flex flex-col gap-1 rounded-2xl border border-input p-4 text-foreground no-underline hover:bg-muted"
          >
            <span className="font-display text-xl font-extrabold">{copy.nav.calculator}</span>
            <span className="text-sm text-muted-foreground">{copy.landing.calculatorTeaser}</span>
          </Link>
          <Link
            to="/$lang/faq"
            params={{ lang }}
            className="flex flex-col gap-1 rounded-2xl border border-input p-4 text-foreground no-underline hover:bg-muted"
          >
            <span className="font-display text-xl font-extrabold">{copy.nav.faq}</span>
            <span className="text-sm text-muted-foreground">{copy.landing.faqTeaser}</span>
          </Link>
        </div>
      </section>
    </>
  )
}
