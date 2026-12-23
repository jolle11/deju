import { createFileRoute } from '@tanstack/react-router'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PublicPage } from '#/components/public-page'
import { asLocale } from '#/lib/public-lang'
import { breadcrumbLd, seoHead } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'

export const Route = createFileRoute('/$lang/faq')({
  ssr: true,
  head: ({ params }) => {
    const lang = asLocale(params.lang)
    const copy = SEO_COPY[lang]
    return seoHead({
      lang,
      subpath: '/faq',
      title: copy.faq.title,
      description: copy.faq.description,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: copy.faq.items.map((it) => ({
            '@type': 'Question',
            name: it.q,
            acceptedAnswer: { '@type': 'Answer', text: it.a },
          })),
        },
        breadcrumbLd([
          { name: 'Deju', path: `/${lang}` },
          { name: copy.nav.faq, path: `/${lang}/faq` },
        ]),
      ],
    })
  },
  component: Faq,
})

function Faq() {
  const lang = usePublicLang()
  const copy = SEO_COPY[lang].faq
  return (
    <PublicPage title={copy.h1}>
      <div className="grid gap-4 md:grid-cols-2">
        {copy.items.map((it) => (
          <section key={it.q} className="surface flex flex-col gap-2 p-6">
            <h2 className="font-display text-2xl leading-tight font-extrabold">{it.q}</h2>
            <p className="text-muted-foreground">{it.a}</p>
          </section>
        ))}
      </div>
      <StartCta className="self-start" />
    </PublicPage>
  )
}
