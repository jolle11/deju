import { createFileRoute } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { DayBar } from '#/components/bowl'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PublicPage } from '#/components/public-page'
import { PLANS } from '#/lib/plans'
import { asLocale } from '#/lib/public-lang'
import { PLAN_SLUGS, type PlanSlug } from '#/lib/public-pages'
import { absoluteUrl, breadcrumbLd, seoHead } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'

export const Route = createFileRoute('/$lang/calculator')({
  ssr: true,
  head: ({ params }) => {
    const lang = asLocale(params.lang)
    const copy = SEO_COPY[lang]
    return seoHead({
      lang,
      subpath: '/calculator',
      title: copy.calculator.title,
      description: copy.calculator.description,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: copy.calculator.h1,
          url: absoluteUrl(`/${lang}/calculator`),
          applicationCategory: 'HealthApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        },
        breadcrumbLd([
          { name: 'Deju', path: `/${lang}` },
          { name: copy.nav.calculator, path: `/${lang}/calculator` },
        ]),
      ],
    })
  },
  component: Calculator,
})

const MINUTES_PER_DAY = 24 * 60

/** "HH:MM" plus `hours`, wrapped to a clock time and the number of days it rolls over. */
function addHours(time: string, hours: number) {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + hours * 60
  const wrapped = ((total % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    time: `${pad(Math.floor(wrapped / 60))}:${pad(wrapped % 60)}`,
    days: Math.floor(total / MINUTES_PER_DAY),
  }
}

function Calculator() {
  const lang = usePublicLang()
  const copy = SEO_COPY[lang]
  const c = copy.calculator
  const [slug, setSlug] = useState<PlanSlug>('16-8')
  const [lastMeal, setLastMeal] = useState('20:00')
  const planId = useId()
  const timeId = useId()

  const plan = PLANS[PLAN_SLUGS.indexOf(slug)]
  const valid = /^\d{2}:\d{2}$/.test(lastMeal)
  const end = valid ? addHours(lastMeal, plan.fastHours) : null
  const close = valid ? addHours(lastMeal, plan.fastHours + plan.windowHours) : null

  const field = 'w-full rounded-2xl border border-input bg-muted px-4 py-3 text-xl'

  return (
    <PublicPage title={c.h1} intro={c.intro}>
      <div className="grid gap-4 md:grid-cols-2">
        <form
          className="surface flex flex-col justify-center gap-6 p-6 lg:p-8"
          onSubmit={(e) => e.preventDefault()}
        >
          <label htmlFor={planId} className="flex flex-col gap-2 font-bold">
            {c.plan}
            <select
              id={planId}
              value={slug}
              onChange={(e) => setSlug(e.target.value as PlanSlug)}
              className={field}
            >
              {PLAN_SLUGS.map((s) => (
                <option key={s} value={s}>
                  {copy.plans.items[s].name}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor={timeId} className="flex flex-col gap-2 font-bold">
            {c.lastMeal}
            <input
              id={timeId}
              type="time"
              value={lastMeal}
              onChange={(e) => setLastMeal(e.target.value)}
              className={field}
            />
          </label>
        </form>

        {end && close && (
          <section
            aria-live="polite"
            className="on-bowl flex flex-col gap-4 rounded-[1.75rem] p-6 lg:p-8"
          >
            <h2 className="font-bold text-muted-foreground">{c.result}</h2>
            <p className="text-xl">
              {c.fastEnds}{' '}
              <strong className="block font-display text-7xl leading-none tabular-nums">
                {end.time}
              </strong>
              {end.days > 0 && ` ${c.nextDay}`} {c.windowCloses}{' '}
              <strong className="font-display text-3xl tabular-nums">{close.time}</strong>
              {close.days > 0 && ` ${c.nextDay}`}.
            </p>
            <DayBar
              fastHours={plan.fastHours}
              windowHours={plan.windowHours}
              className="mt-auto h-5"
            />
          </section>
        )}
      </div>

      <StartCta label={c.cta} className="self-start" />
    </PublicPage>
  )
}
