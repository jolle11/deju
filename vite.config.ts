import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'
import { publicPaths } from './src/lib/public-pages'

const config = defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [
    command === 'serve' && devtools(),
    nitro({ rollupConfig: { external: [/^@sentry\//] } }),
    tailwindcss(),
    tanstackStart({
      spa: { enabled: true },
      // Public pages ship as static HTML so search engines and link previews see real content.
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
      pages: publicPaths().map((path) => ({ path })),
    }),
    viteReact(),
  ],
}))

export default config
