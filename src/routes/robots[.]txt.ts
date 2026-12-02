import { createFileRoute } from '@tanstack/react-router'
import { SITE_URL } from '#/lib/seo'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = SITE_URL || new URL(request.url).origin
        const body = [
          'User-agent: *',
          'Allow: /',
          // Signed-in app screens: nothing to index.
          'Disallow: /login',
          'Disallow: /onboarding',
          'Disallow: /history',
          'Disallow: /settings',
          '',
          `Sitemap: ${origin}/sitemap.xml`,
          '',
        ].join('\n')
        return new Response(body, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})
