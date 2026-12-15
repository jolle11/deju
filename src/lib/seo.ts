import { DEFAULT_PUBLIC_LOCALE, PUBLIC_LOCALES, type PublicLocale } from './public-pages'

/**
 * Public origin used for canonical URLs, hreflang, Open Graph and the sitemap.
 * Set VITE_SITE_URL at build time (e.g. https://deju.app); without it the tags
 * fall back to root-relative URLs, which crawlers resolve against the page.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/+$/, '')

export const absoluteUrl = (path: string, origin = SITE_URL) => `${origin}${path}`

const OG_LOCALE: Record<PublicLocale, string> = {
  es: 'es_ES',
  ca: 'ca_ES',
  en: 'en_US',
  fr: 'fr_FR',
  de: 'de_DE',
  pt: 'pt_PT',
  nl: 'nl_NL',
  it: 'it_IT',
  gl: 'gl_ES',
  eu: 'eu_ES',
}

type HeadInput = {
  lang: PublicLocale
  /** Path after `/<lang>`, e.g. `/plans/16-8` ('' for the landing). */
  subpath: string
  title: string
  description: string
  jsonLd?: object[]
}

/** Title, description, canonical, hreflang alternates, Open Graph and JSON-LD for a public page. */
export function seoHead({ lang, subpath, title, description, jsonLd = [] }: HeadInput) {
  const url = absoluteUrl(`/${lang}${subpath}`)
  const image = absoluteUrl('/og-image.png')
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'robots', content: 'index, follow, max-image-preview:large' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Deju' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Deju' },
      { property: 'og:locale', content: OG_LOCALE[lang] },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
    ],
    links: [
      { rel: 'canonical', href: url },
      ...PUBLIC_LOCALES.map((l) => ({
        rel: 'alternate',
        hrefLang: l,
        href: absoluteUrl(`/${l}${subpath}`),
      })),
      {
        rel: 'alternate',
        hrefLang: 'x-default',
        href: absoluteUrl(`/${DEFAULT_PUBLIC_LOCALE}${subpath}`),
      },
    ],
    scripts: jsonLd.map((data) => ({
      type: 'application/ld+json',
      children: JSON.stringify(data),
    })),
  }
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  }
}

/**
 * `og:locale:alternate` repeats one property, and the router's head() keeps only
 * one meta per property, so the public layout renders these (React hoists them).
 */
export function ogLocaleAlternates(lang: PublicLocale) {
  return PUBLIC_LOCALES.filter((l) => l !== lang).map((l) => OG_LOCALE[l])
}
