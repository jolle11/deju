import { createFileRoute } from '@tanstack/react-router'
import { StartCta, usePublicLang } from '#/components/public-cta'
import { PublicPage } from '#/components/public-page'
import { asLocale } from '#/lib/public-lang'
import { seoHead } from '#/lib/seo'
import { SEO_COPY } from '#/lib/seo-content'

export const Route = createFileRoute('/$lang/privacy')({
  ssr: true,
  head: ({ params }) => {
    const lang = asLocale(params.lang)
    const copy = SEO_COPY[lang].privacy
    return seoHead({ lang, subpath: '/privacy', title: copy.title, description: copy.description })
  },
  component: Page,
})

function Page() {
  const copy = SEO_COPY[usePublicLang()].privacy
  return (
    <PublicPage title={copy.h1}>
      <div className="flex max-w-3xl flex-col gap-5 text-lg">
        {copy.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <StartCta className="self-start" />
    </PublicPage>
  )
}
