import { createFileRoute } from '@tanstack/react-router'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { translator } from '#/lib/preferences'
import { asLocale } from '#/lib/public-lang'
import { breadcrumbLd, seoHead } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'
import { ZONES } from '#/lib/zones'

export const Route = createFileRoute('/$lang/stages')({
  ssr: true,
  head: ({ params }) => {
    const lang = asLocale(params.lang)
    const copy = SEO_COPY[lang]
    return seoHead({
      lang,
      subpath: '/stages',
      title: copy.stages.title,
      description: copy.stages.description,
      jsonLd: [
        breadcrumbLd([
          { name: 'Deju', path: `/${lang}` },
          { name: copy.nav.stages, path: `/${lang}/stages` },
        ]),
      ],
    })
  },
  component: Stages,
})

function Stages() {
  const lang = usePublicLang()
  const t = translator(lang)
  const copy = SEO_COPY[lang].stages
  return (
    <article className="flex flex-col gap-8 lg:max-w-3xl">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-4xl font-extrabold tracking-tight lg:text-6xl">
          {copy.h1}
        </h1>
        <p className="text-lg text-muted-foreground">{copy.intro}</p>
      </header>
      <ol className="flex flex-col gap-4">
        {ZONES.map((z) => (
          <li
            key={z.id}
            className="flex flex-col gap-2 rounded-2xl border border-input border-l-4 p-5"
            style={{ borderLeftColor: z.color }}
          >
            <span className="text-sm font-bold" style={{ color: z.color }}>
              {copy.fromHours(z.fromHours)}
            </span>
            <h2 className="font-display text-2xl font-extrabold">{t(`zone.${z.id}`)}</h2>
            <p className="font-bold">{t(`zone.${z.id}.desc`)}</p>
            <p className="text-muted-foreground">{copy.details[z.id]}</p>
          </li>
        ))}
      </ol>
      <StartCta label={copy.cta} className="self-start" />
    </article>
  )
}
