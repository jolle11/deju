import { createFileRoute } from '@tanstack/react-router'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PublicPage } from '#/components/public-page'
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
    <PublicPage title={copy.h1} intro={copy.intro}>
      <ol className="flex flex-col gap-4">
        {ZONES.map((z) => (
          <li key={z.id} className="surface grid overflow-hidden md:grid-cols-[15rem_1fr]">
            <span
              className="flex items-end p-6 font-display text-3xl leading-none font-extrabold text-[#17352c]"
              style={{ backgroundColor: z.color }}
            >
              {copy.fromHours(z.fromHours)}
            </span>
            <div className="flex flex-col gap-2 p-6">
              <h2 className="font-display text-3xl font-extrabold">{t(`zone.${z.id}`)}</h2>
              <p className="text-lg font-bold">{t(`zone.${z.id}.desc`)}</p>
              <p className="max-w-3xl text-muted-foreground">{copy.details[z.id]}</p>
            </div>
          </li>
        ))}
      </ol>
      <StartCta label={copy.cta} className="self-start" />
    </PublicPage>
  )
}
