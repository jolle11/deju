import { createFileRoute, redirect } from '@tanstack/react-router'
import { isLoggedIn } from '#/lib/pb'
import { currentLocale } from '#/lib/preferences'

/** Old landing URL: the public landing now lives at `/<lang>`. */
export const Route = createFileRoute('/welcome')({
  beforeLoad: () => {
    if (isLoggedIn()) throw redirect({ to: '/' })
    throw redirect({ to: '/$lang', params: { lang: currentLocale() }, replace: true })
  },
})
