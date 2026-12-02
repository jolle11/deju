/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PB_URL?: string
  readonly VITE_VAPID_PUBLIC_KEY: string
  /** Public origin for canonical/OG/sitemap URLs, e.g. https://deju.app */
  readonly VITE_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
