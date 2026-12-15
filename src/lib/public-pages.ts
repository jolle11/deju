/**
 * Public, indexable pages. Dependency-free so vite.config.ts can import it to
 * prerender them and the sitemap can list them.
 */
export const PUBLIC_LOCALES = ['es', 'ca', 'en', 'fr', 'de', 'pt', 'nl', 'it', 'gl', 'eu'] as const
export type PublicLocale = (typeof PUBLIC_LOCALES)[number]

/** Language for `x-default`: the one most visitors outside the supported languages can read. */
export const DEFAULT_PUBLIC_LOCALE: PublicLocale = 'en'

export const PLAN_SLUGS = ['14-10', '16-8', '18-6', '20-4', 'omad'] as const
export type PlanSlug = (typeof PLAN_SLUGS)[number]

/** Locale-independent paths after `/<lang>`. */
export const PUBLIC_SUBPATHS = [
  '',
  '/plans',
  ...PLAN_SLUGS.map((s) => `/plans/${s}`),
  '/stages',
  '/calculator',
  '/faq',
  '/about',
  '/privacy',
] as const

export function publicPaths() {
  return PUBLIC_LOCALES.flatMap((l) => PUBLIC_SUBPATHS.map((p) => `/${l}${p}`))
}

export function isPublicPath(pathname: string) {
  return new RegExp(`^/(${PUBLIC_LOCALES.join('|')})(/|$)`).test(pathname)
}
