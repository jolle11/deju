import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { StartCta, usePublicLang } from '#/components/public-cta'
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
    <article className="flex flex-col gap-8 lg:max-w-3xl">
      <header className="flex flex-col gap-4">
        <Link to="/$lang/plans" params={{ lang }} className="text-sm font-bold">
          ← {SEO_COPY[lang].nav.plans}
        </Link>
        <h1 className="font-display text-4xl font-extrabold tracking-tight lg:text-6xl">
          {copy.pageTitle(item.name).split(' | ')[0]}
        </h1>
        <p className="text-lg text-muted-foreground">{item.summary}</p>
      </header>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-input p-4">
          <dt className="text-sm text-muted-foreground">{copy.fastLabel}</dt>
          <dd className="font-display text-4xl font-extrabold">{plan.fastHours}h</dd>
        </div>
        <div className="rounded-2xl border border-input p-4">
          <dt className="text-sm text-muted-foreground">{copy.windowLabel}</dt>
          <dd className="font-display text-4xl font-extrabold">{plan.windowHours}h</dd>
        </div>
      </dl>

      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl font-extrabold">{copy.forWhoTitle}</h2>
        <p>{item.forWho}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl font-extrabold">{copy.exampleTitle}</h2>
        <p>{item.example}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl font-extrabold">{copy.tipsTitle}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {item.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <StartCta label={copy.cta} className="self-start" />

      <nav className="flex flex-col gap-3">
        <h2 className="font-display text-xl font-extrabold">{copy.otherPlans}</h2>
        <ul className="flex flex-wrap gap-2">
          {PLAN_SLUGS.filter((s) => s !== slug).map((s) => (
            <li key={s}>
              <Link
                to="/$lang/plans/$plan"
                params={{ lang, plan: s }}
                className="block rounded-full border border-input px-4 py-2 font-bold text-foreground no-underline hover:bg-muted"
              >
                {copy.items[s].name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  )
}
