import manropeUrl from '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, HeadContent, Scripts, useParams } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { useEffect } from 'react'
import { refreshSession } from '#/lib/auth'
import { ACCENTS, STORAGE_KEY } from '#/lib/preferences'
import { asLocale } from '#/lib/public-lang'
import { PUBLIC_LOCALES } from '#/lib/public-pages'
import { syncPushSubscription } from '#/lib/push'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  // Public `/$lang` pages opt into SSR/prerendering; the app routes stay client-only (start.ts).
  ssr: true,
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
      { title: 'Deju · App de ayuno intermitente' },
      {
        name: 'description',
        content:
          'Temporizador de ayuno intermitente gratis: planes 16:8, 18:6 y OMAD, fases del ayuno, estadísticas y recordatorios.',
      },
      { name: 'application-name', content: 'Deju' },
      { name: 'theme-color', content: '#0a1418' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      // Still needed for standalone mode on older iOS versions.
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      {
        rel: 'preload',
        href: manropeUrl,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    ],
    scripts: [
      // Umami analytics.
      {
        defer: true,
        src: 'https://umamis.up.railway.app/script.js',
        'data-website-id': '215ed509-80d4-4c9b-bcbe-27f49348576c',
      },
    ],
  }),
  shellComponent: RootDocument,
})

/** Applies the cached theme before first paint so there is no light/dark flash. */
const THEME_BOOT_SCRIPT = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||'{}');var t=p.theme||'system';var d=t==='dark'||t==='light'?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;r.classList.toggle('dark',d);var a=p.theme===''?'default':${JSON.stringify(ACCENTS)}.includes(p.accent)?p.accent:'default';r.dataset.theme=a;r.dataset.accent=a;if(a==='custom'&&/^#[0-9a-f]{6}$/i.test(p.customColor))r.style.setProperty('--custom-accent',p.customColor);if(p.language&&!/^\\/(${PUBLIC_LOCALES.join('|')})(\\/|$)/.test(location.pathname))r.lang=p.language}catch(e){}`

/**
 * iOS standalone PWAs launch with a viewport that stops short of the screen
 * bottom, leaving a blank strip until the first scroll (WebKit bug, iOS 26).
 * A 1px scroll and back right after launch makes WebKit recompute it. The
 * page may be too short to scroll, so it is briefly made 1px taller.
 */
function useIosStandaloneViewportFix() {
  useEffect(() => {
    const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
    if (!standalone) return
    const root = document.documentElement
    const nudge = () => {
      const previous = root.style.minHeight
      root.style.minHeight = 'calc(100% + 1px)'
      window.scrollTo(0, 1)
      requestAnimationFrame(() => {
        window.scrollTo(0, 0)
        root.style.minHeight = previous
      })
    }
    // Run after the first layout, and again when the app returns from the background.
    const timer = setTimeout(nudge, 50)
    const onVisible = () => {
      if (document.visibilityState === 'visible') setTimeout(nudge, 50)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
}

function useServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => syncPushSubscription())
      .catch(() => {})
  }, [])
}

/** Keeps the session and synced preferences fresh while the app is open. */
function useSessionRefresh() {
  useEffect(() => {
    refreshSession(true)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshSession()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])
}

function RootDocument({ children }: { children: React.ReactNode }) {
  useServiceWorker()
  useIosStandaloneViewportFix()
  useSessionRefresh()

  // Public pages are prerendered in the language of their URL.
  const { lang } = useParams({ strict: false })

  return (
    // The inline script below adjusts class/lang/data-accent before hydration.
    <html lang={lang ? asLocale(lang) : 'es'} className="dark" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static, avoids a theme flash */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        {children}
        {import.meta.env.DEV && (
          <TanStackDevtools
            config={{
              position: 'bottom-right',
              hideUntilHover: true,
            }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        )}
        <Scripts />
      </body>
    </html>
  )
}
