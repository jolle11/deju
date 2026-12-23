import { createFileRoute, Link } from '@tanstack/react-router'
import { BellRing, ChartNoAxesColumn, Flame, Timer } from 'lucide-react'
import { Bowl, DayBar } from '#/components/bowl'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { Band } from '#/components/public-page'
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
      <section className="on-field overflow-hidden px-6 pt-6 md:px-8">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-6 md:py-16 lg:py-28">
            <h1 className="font-display text-6xl leading-[0.95] font-extrabold tracking-tight lg:text-8xl">
              {t('welcome.title')}
            </h1>
            <p className="max-w-md text-lg text-muted-foreground lg:text-xl">
              {t('welcome.subtitle')}
            </p>
            <div className="flex flex-col gap-3 lg:flex-row">
              <StartCta />
              <Link
                to="/login"
                className="btn-soft rounded-full px-8 py-4 text-center text-lg font-extrabold no-underline"
              >
                {t('welcome.login')}
              </Link>
            </div>
          </div>
          {/* The bowl sinks below the fold of the band. */}
          <Bowl
            food="waiting"
            progress={0.75}
            className="mx-auto -mb-10 max-w-sm self-end md:-mb-16 lg:max-w-xl"
          >
            <span className="text-sm font-bold text-muted-foreground lg:text-base">
              {t('home.fastOf', { h: 16 })}
            </span>
            <span className="font-display text-5xl leading-none font-extrabold tracking-tight tabular-nums lg:text-7xl">
              12:00:00
            </span>
          </Bowl>
        </div>
      </section>

      <Band>
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ Icon, title, desc }) => (
            <li key={title} className="flex flex-col gap-2">
              <Icon className="size-9" strokeWidth={2.25} aria-hidden="true" />
              <h2 className="mt-2 font-display text-2xl leading-tight font-extrabold">
                {t(title)}
              </h2>
              <p className="text-muted-foreground">{t(desc)}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band className="on-bowl">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-4xl leading-none font-extrabold tracking-tight lg:text-6xl">
              {copy.landing.plansTitle}
            </h2>
            <p className="text-lg text-muted-foreground">{copy.landing.plansIntro}</p>
          </div>
          <ul className="flex flex-col divide-y divide-input">
            {PLAN_SLUGS.map((slug, i) => (
              <li key={slug}>
                <Link
                  to="/$lang/plans/$plan"
                  params={{ lang, plan: slug }}
                  className="grid grid-cols-[7.5rem_1fr] items-center gap-4 rounded-2xl py-4 no-underline hover:bg-muted sm:grid-cols-[9rem_1fr_6rem]"
                >
                  <span className="font-display text-4xl leading-none font-extrabold">
                    {copy.plans.items[slug].name.split(' ')[0]}
                  </span>
                  <DayBar
                    fastHours={PLANS[i].fastHours}
                    windowHours={PLANS[i].windowHours}
                    className="h-4"
                  />
                  <span className="hidden text-right font-bold text-muted-foreground sm:block">
                    {PLANS[i].fastHours}h / {PLANS[i].windowHours}h
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band>
        <div className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <h2 className="font-display text-4xl leading-none font-extrabold tracking-tight lg:text-6xl">
              {copy.landing.stagesTitle}
            </h2>
            <p className="text-lg text-muted-foreground">{copy.landing.stagesIntro}</p>
          </div>
          <ol className="grid overflow-hidden rounded-[1.75rem] text-[#17352c] lg:grid-cols-5">
            {ZONES.map((z) => (
              <li
                key={z.id}
                className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-2 p-5 lg:flex lg:flex-col lg:p-6"
                style={{ backgroundColor: z.color }}
              >
                <span className="row-span-2 font-bold text-balance">
                  {copy.stages.fromHours(z.fromHours)}
                </span>
                <h3 className="font-display text-2xl leading-tight font-extrabold lg:mt-16">
                  {t(`zone.${z.id}`)}
                </h3>
                <p>{t(`zone.${z.id}.desc`)}</p>
              </li>
            ))}
          </ol>
          <Link to="/$lang/stages" params={{ lang }} className="self-start text-lg font-bold">
            {copy.nav.stages} →
          </Link>
        </div>
      </Band>

      <Band className="on-field">
        <h2 className="mb-8 font-display text-4xl leading-none font-extrabold tracking-tight lg:text-6xl">
          {copy.landing.toolsTitle}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            to="/$lang/calculator"
            params={{ lang }}
            className="surface flex flex-col gap-2 p-6 no-underline hover:bg-muted lg:p-8"
          >
            <span className="font-display text-3xl font-extrabold">{copy.nav.calculator}</span>
            <span className="text-muted-foreground">{copy.landing.calculatorTeaser}</span>
          </Link>
          <Link
            to="/$lang/faq"
            params={{ lang }}
            className="surface flex flex-col gap-2 p-6 no-underline hover:bg-muted lg:p-8"
          >
            <span className="font-display text-3xl font-extrabold">{copy.nav.faq}</span>
            <span className="text-muted-foreground">{copy.landing.faqTeaser}</span>
          </Link>
        </div>
      </Band>
    </>
  )
}
