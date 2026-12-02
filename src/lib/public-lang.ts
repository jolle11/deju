import { PUBLIC_LOCALES, type PublicLocale } from './public-pages'

/** Route param → locale; invalid values 404 in the layout, this only keeps head() typed. */
export const asLocale = (lang: string): PublicLocale =>
  PUBLIC_LOCALES.includes(lang as PublicLocale) ? (lang as PublicLocale) : 'es'
