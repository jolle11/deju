import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { DayBar } from '#/components/bowl'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PublicPage } from '#/components/public-page'
import { PLANS } from '#/lib/plans'
import { asLocale } from '#/lib/public-lang'
import { PLAN_SLUGS, type PlanSlug } from '#/lib/public-pages'
import { breadcrumbLd, seoHead } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'

const asSlug = (plan: string) => (PLAN_SLUGS.includes(plan as PlanSlug) ? (plan as PlanSlug) : null)

export const Route = createFileRoute('/$lang/plans/$plan')({
  ssr: true,
  beforeLoad: ({ params }) => {
    if (!asSlug(params.plan)) throw notFound()
  },
  head: ({ params }) => {
    const lang = asLocale(params.lang)
    const slug = asSlug(params.plan) ?? '16-8'
    const copy = SEO_COPY[lang]
    const item = copy.plans.items[slug]
    return seoHead({
      lang,
      subpath: `/plans/${slug}`,
      title: copy.plans.pageTitle(item.name),
      description: item.summary,
      jsonLd: [
        breadcrumbLd([
          { name: 'Deju', path: `/${lang}` },
          { name: copy.nav.plans, path: `/${lang}/plans` },
          { name: item.name, path: `/${lang}/plans/${slug}` },
        ]),
      ],
    })
  },
  component: PlanPage,
})

function PlanPage() {
  const lang = usePublicLang()
  const slug = asSlug(Route.useParams().plan) ?? '16-8'
  const copy = SEO_COPY[lang].plans
  const item = copy.items[slug]
  const plan = PLANS[PLAN_SLUGS.indexOf(slug)]

  return (
    <PublicPage
      title={copy.pageTitle(item.name).split(' | ')[0]}
      intro={item.summary}
      back={
        <Link to="/$lang/plans" params={{ lang }} className="self-start font-bold">
          ← {SEO_COPY[lang].nav.plans}
        </Link>
      }
    >
      <dl className="on-bowl grid grid-cols-2 gap-x-6 gap-y-5 rounded-[1.75rem] p-6 lg:p-8">
        <div className="flex flex-col-reverse gap-1">
          <dt className="font-semibold text-muted-foreground">{copy.fastLabel}</dt>
          <dd className="font-display text-6xl leading-none font-extrabold lg:text-8xl">
            {plan.fastHours}h
          </dd>
        </div>
        <div className="flex flex-col-reverse gap-1 text-right">
          <dt className="font-semibold text-muted-foreground">{copy.windowLabel}</dt>
          <dd className="font-display text-6xl leading-none font-extrabold lg:text-8xl">
            {plan.windowHours}h
          </dd>
        </div>
        <DayBar
          fastHours={plan.fastHours}
          windowHours={plan.windowHours}
          className="col-span-2 h-5"
        />
      </dl>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="surface flex flex-col gap-2 p-6">
          <h2 className="font-display text-2xl font-extrabold">{copy.forWhoTitle}</h2>
          <p>{item.forWho}</p>
        </section>
        <section className="surface flex flex-col gap-2 p-6">
          <h2 className="font-display text-2xl font-extrabold">{copy.exampleTitle}</h2>
          <p>{item.example}</p>
        </section>
        <section className="surface flex flex-col gap-2 p-6">
          <h2 className="font-display text-2xl font-extrabold">{copy.tipsTitle}</h2>
          <ul className="list-disc space-y-1 pl-5">
            {item.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      </div>

      <StartCta label={copy.cta} className="self-start" />

      <nav className="flex flex-col gap-3">
        <h2 className="font-display text-2xl font-extrabold">{copy.otherPlans}</h2>
        <ul className="flex flex-wrap gap-2">
          {PLAN_SLUGS.filter((s) => s !== slug).map((s) => (
            <li key={s}>
              <Link
                to="/$lang/plans/$plan"
                params={{ lang, plan: s }}
                className="btn-soft block rounded-full px-5 py-3 font-bold no-underline"
              >
                {copy.items[s].name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PublicPage>
  )
}
