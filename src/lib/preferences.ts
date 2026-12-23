import { useSyncExternalStore } from 'react'
import { LOCALES, type Locale, MESSAGES, type MessageKey } from './messages'
import { currentUser, pb, users } from './pb'
import { isPublicPath } from './public-pages'

export const THEMES = ['system', 'light', 'dark'] as const
export type ThemePref = (typeof THEMES)[number]
export const ACCENTS = ['default', 'lagoon', 'sunset', 'violet', 'forest', 'custom'] as const
export type Accent = (typeof ACCENTS)[number]

export type Prefs = {
  /** "" = follow the device language */
  language: '' | Locale
  /** Appearance mode, independent of the selected palette. */
  theme: ThemePref
  accent: Accent
  /** Base color used when accent is 'custom'. */
  customColor: string
  targetHours: number
  /** 0 = no next-fast reminder */
  eatingWindowHours: number
  /** Weight/waist log: "" = not asked yet (asked during onboarding). */
  bodyTracking: '' | 'on' | 'off'
}

export const DEFAULT_TARGET_HOURS = 16
export const DEFAULT_CUSTOM_COLOR = '#d6336c'

export const isHexColor = (v: unknown): v is string =>
  typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

export const DEFAULT_PREFS: Prefs = {
  language: '',
  theme: 'system',
  accent: 'default',
  customColor: DEFAULT_CUSTOM_COLOR,
  targetHours: DEFAULT_TARGET_HOURS,
  eatingWindowHours: 0,
  bodyTracking: '',
}

/** Mirrors the prefs locally so the theme applies before React boots (see __root.tsx). */
export const STORAGE_KEY = 'deju-prefs'

function sanitize(raw: Partial<Record<keyof Prefs, unknown>> | null | undefined): Prefs {
  const r = raw ?? {}
  return {
    language: LOCALES.includes(r.language as Locale) ? (r.language as Locale) : '',
    theme: THEMES.includes(r.theme as ThemePref) ? (r.theme as ThemePref) : 'system',
    // Legacy empty mode selected the monochrome palette, regardless of accent.
    accent:
      r.theme === ''
        ? 'default'
        : ACCENTS.includes(r.accent as Accent)
          ? (r.accent as Accent)
          : 'default',
    customColor: isHexColor(r.customColor) ? r.customColor.toLowerCase() : DEFAULT_CUSTOM_COLOR,
    targetHours: Number(r.targetHours) > 0 ? Number(r.targetHours) : DEFAULT_TARGET_HOURS,
    eatingWindowHours: Number(r.eatingWindowHours) > 0 ? Number(r.eatingWindowHours) : 0,
    bodyTracking: r.bodyTracking === 'on' || r.bodyTracking === 'off' ? r.bodyTracking : '',
  }
}

function readLocal(): Partial<Prefs> | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
}

// --- store -------------------------------------------------------------------

let prefs: Prefs = DEFAULT_PREFS
const listeners = new Set<() => void>()

function emit(next: Prefs) {
  prefs = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {}
  applyToDocument()
  for (const fn of listeners) fn()
}

/** The logged-in user's record is the source of truth; localStorage is a fast cache. */
function loadFromUser() {
  const user = currentUser()
  emit(sanitize(user ? { ...readLocal(), ...user } : readLocal()))
  syncResolvedLocale()
}

if (typeof window !== 'undefined') {
  prefs = sanitize(readLocal())
  pb.authStore.onChange(() => loadFromUser())
  loadFromUser()
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', () => applyToDocument())
  window.addEventListener('languagechange', () => {
    for (const fn of listeners) fn()
    syncResolvedLocale()
  })
}

export function usePrefs() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => prefs,
    () => DEFAULT_PREFS,
  )
}

/** Optimistically updates prefs and persists them to the user record. */
export async function updatePrefs(patch: Partial<Prefs>) {
  const previous = prefs
  emit({ ...prefs, ...patch })
  const user = currentUser()
  if (!user) return
  try {
    await users().update(user.id, {
      ...patch,
      theme: prefs.theme,
      accent: prefs.accent,
      customColor: prefs.customColor,
    })
    syncResolvedLocale()
  } catch (err) {
    emit(previous)
    throw err
  }
}

// --- theme -------------------------------------------------------------------

export function resolveTheme(theme: ThemePref) {
  if (theme === 'light' || theme === 'dark') return theme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyToDocument() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const dark = resolveTheme(prefs.theme) === 'dark'
  root.classList.toggle('dark', dark)
  root.dataset.theme = prefs.accent
  root.dataset.accent = prefs.accent
  // The custom palette is derived from this base color in styles.css.
  if (prefs.accent === 'custom') root.style.setProperty('--custom-accent', prefs.customColor)
  else root.style.removeProperty('--custom-accent')
  // Public pages carry their language in the URL; the root route sets it.
  if (!isPublicPath(location.pathname)) root.lang = resolveLocale(prefs.language)
  // Tint the browser/OS chrome to match the field at the top of every screen.
  const color = getComputedStyle(root).getPropertyValue('--field').trim()
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = color || (dark ? '#1c4236' : '#ffc83a')
  }
}

// --- language ----------------------------------------------------------------

export function resolveLocale(language: Prefs['language']): Locale {
  if (language) return language
  if (typeof navigator === 'undefined') return 'es'
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.toLowerCase().split('-')[0] as Locale
    if (LOCALES.includes(base)) return base
  }
  return 'en'
}

/** Lets the worker send notifications in the language the user actually sees. */
function syncResolvedLocale() {
  const user = currentUser()
  if (!user) return
  const locale = resolveLocale(prefs.language)
  if (user.locale !== locale)
    users()
      .update(user.id, { locale })
      .catch(() => {})
}

/** The language the app UI is shown in right now (client only). */
export const currentLocale = () => resolveLocale(prefs.language)

export type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string

export function useI18n() {
  const { language } = usePrefs()
  // Server render and hydration use the default; the client re-renders right after.
  const locale = useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => resolveLocale(language),
    () => 'es' as Locale,
  )
  return { t: translator(locale), locale }
}

/** A translate function pinned to one locale (public pages take it from the URL). */
export function translator(locale: Locale): Translate {
  const messages = MESSAGES[locale]
  return (key, vars) => {
    let text: string = messages[key] ?? MESSAGES.es[key]
    if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v))
    return text
  }
}
