import { Link, useParams } from '@tanstack/react-router'
import { asLocale } from '#/lib/public-lang'
import { SEO_COPY } from '#/lib/seo-content'
import { useLoggedIn } from '#/lib/use-logged-in'
import { cn } from '#/lib/utils'

/** Locale of the current public page (`/$lang/...`). */
export function usePublicLang() {
  return asLocale(useParams({ strict: false }).lang ?? '')
}

export const ctaClass =
  'inline-block rounded-full bg-primary px-8 py-4 text-center text-lg font-extrabold text-primary-foreground no-underline hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'

/** Sign-up button, or a way back into the app for people already signed in. */
export function StartCta({ label, className }: { label?: string; className?: string }) {
  const lang = usePublicLang()
  const copy = SEO_COPY[lang].nav
  const loggedIn = useLoggedIn()
  return loggedIn ? (
    <Link to="/" className={cn(ctaClass, className)}>
      {copy.openApp}
    </Link>
  ) : (
    <Link to="/login" search={{ mode: 'signup' }} className={cn(ctaClass, className)}>
      {label ?? copy.start}
    </Link>
  )
}
