import { createFileRoute } from '@tanstack/react-router'
import { DEFAULT_PUBLIC_LOCALE, PUBLIC_LOCALES, PUBLIC_SUBPATHS } from '#/lib/public-pages'
import { SITE_URL } from '#/lib/seo'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = SITE_URL || new URL(request.url).origin
        const urls = PUBLIC_SUBPATHS.flatMap((sub) => {
          const alternates = [
            ...PUBLIC_LOCALES.map(
              (l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${origin}/${l}${sub}"/>`,
            ),
            `<xhtml:link rel="alternate" hreflang="x-default" href="${origin}/${DEFAULT_PUBLIC_LOCALE}${sub}"/>`,
          ].join('')
          return PUBLIC_LOCALES.map(
            (l) =>
              `<url><loc>${origin}/${l}${sub}</loc>${alternates}<priority>${sub === '' ? '1.0' : '0.8'}</priority></url>`,
          )
        })
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`
        return new Response(xml, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})
