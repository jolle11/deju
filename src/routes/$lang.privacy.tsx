import { createFileRoute } from '@tanstack/react-router'
import { StartCta, usePublicLang } from '#/components/public-cta'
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
    <article className="flex flex-col gap-6 lg:max-w-3xl">
      <h1 className="font-display text-4xl font-extrabold tracking-tight lg:text-6xl">{copy.h1}</h1>
      {copy.body.map((p) => (
        <p key={p} className="text-lg text-muted-foreground">
          {p}
        </p>
      ))}
      <StartCta className="self-start" />
    </article>
  )
}
