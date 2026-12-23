import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { History, LogOut, PanelLeftClose, PanelLeftOpen, Settings, Timer } from 'lucide-react'
import { type ReactNode, useEffect, useState, useSyncExternalStore } from 'react'
import { Logo, LogoMark } from '#/components/logo'
import { logout } from '#/lib/auth'
import type { MessageKey } from '#/lib/messages'
import { useI18n } from '#/lib/preferences'
import { QuickPrefs } from './quick-prefs'

const TABS = [
  { to: '/', label: 'nav.fast', Icon: Timer },
  { to: '/history', label: 'nav.history', Icon: History },
  { to: '/settings', label: 'nav.settings', Icon: Settings },
] as const satisfies readonly {
  to: string
  label: MessageKey
  Icon: unknown
}[]

const SIDEBAR_STORAGE_KEY = 'deju-sidebar-collapsed'
let lastTabIndex = -1
let sidebarCollapsed = false

/**
 * Page frame for signed-in screens: a tab bar within thumb reach on phones, an
 * icon rail on tablets and a full sidebar on desktop.
 */
export function AppShell({ title, children }: { title?: string; children: ReactNode }) {
  const swipe = useTabSwipe()
  const enter = useTabEnterAnimation()
  // Clears the floating tab bar: its height, its own bottom offset and a gap.
  const bottomRoom =
    'pb-[calc(5.25rem+max(0.75rem,calc(env(safe-area-inset-bottom)-0.5rem)))] md:pb-10'
  return (
    <div className="md:flex md:min-h-dvh" {...swipe}>
      <SideNav />
      {title ? (
        <main className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <header className="on-field px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-6 md:px-8 md:pt-12 md:pb-8 lg:px-12">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
              <h1 className="font-display text-4xl font-extrabold tracking-tight lg:text-6xl">
                {title}
              </h1>
              <QuickPrefs className="ml-auto md:hidden" />
            </div>
          </header>
          <div
            className={`${enter} mx-auto flex w-full max-w-[calc(72rem+6rem)] flex-1 flex-col gap-6 px-4 pt-6 md:px-8 lg:px-12 lg:pt-8 ${bottomRoom}`}
          >
            {children}
          </div>
        </main>
      ) : (
        // The timer fills the whole screen with the brand field.
        <main
          className={`on-field flex min-h-dvh min-w-0 flex-1 flex-col gap-4 px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] md:px-8 md:pt-10 lg:px-12 ${bottomRoom}`}
        >
          <header className="flex items-center justify-between gap-4 md:hidden">
            <span className="font-display text-3xl font-extrabold tracking-tight">
              <Logo />
            </span>
            <QuickPrefs />
          </header>
          <div className={`${enter} flex flex-1 flex-col`}>{children}</div>
        </main>
      )}
      <BottomNav />
    </div>
  )
}

/**
 * Phone-only slide-in when switching tabs, from the side of the tab we're
 * coming towards so it matches the swipe direction.
 */
function useTabEnterAnimation() {
  const { pathname } = useLocation()
  const index = TABS.findIndex((tab) => tab.to === pathname)
  const [animation] = useState(() => {
    if (lastTabIndex === -1 || index === -1 || index === lastTabIndex) return ''
    const from =
      index > lastTabIndex ? 'max-md:slide-in-from-right-12' : 'max-md:slide-in-from-left-12'
    return `max-md:animate-in max-md:fade-in-0 max-md:duration-200 max-md:ease-out motion-reduce:animate-none ${from}`
  })
  useEffect(() => {
    if (index !== -1) lastTabIndex = index
  }, [index])
  return animation
}

const SWIPE_MIN_DISTANCE = 60

/**
 * Horizontal swipe between tabs on touch screens. The first and last tabs are
 * hard stops. Swipes starting inside dialogs, form controls or horizontally
 * scrollable areas are ignored so they keep their own gestures.
 */
function useTabSwipe() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [start, setStart] = useState<{ x: number; y: number } | null>(null)

  return {
    onTouchStart(event: React.TouchEvent) {
      const target = event.target as HTMLElement
      if (
        event.touches.length !== 1 ||
        window.matchMedia('(min-width: 768px)').matches ||
        target.closest('[role="dialog"], dialog, input, textarea, select, [data-no-swipe]') ||
        isInHorizontalScroller(target)
      ) {
        setStart(null)
        return
      }
      setStart({ x: event.touches[0].clientX, y: event.touches[0].clientY })
    },
    onTouchEnd(event: React.TouchEvent) {
      if (!start) return
      const dx = event.changedTouches[0].clientX - start.x
      const dy = event.changedTouches[0].clientY - start.y
      setStart(null)
      if (Math.abs(dx) < SWIPE_MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return
      const index = TABS.findIndex((tab) => tab.to === pathname)
      if (index === -1) return
      // Right-to-left swipe moves to the next tab.
      const next = TABS[index + (dx < 0 ? 1 : -1)]
      if (next) navigate({ to: next.to })
    },
  }
}

function isInHorizontalScroller(element: HTMLElement | null) {
  for (let el = element; el && el !== document.body; el = el.parentElement) {
    const { overflowX } = getComputedStyle(el)
    if ((overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth) {
      return true
    }
  }
  return false
}

const TABLET = '(max-width: 1023px)'

/** Tablets have no room for the full sidebar, so they always get the rail. */
function useIsTablet() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(TABLET)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia(TABLET).matches,
    () => false,
  )
}

function SideNav() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [userCollapsed, setCollapsed] = useState(sidebarCollapsed)
  const collapsed = useIsTablet() || userCollapsed
  const [tooltipDismissed, setTooltipDismissed] = useState(false)

  useEffect(() => {
    try {
      sidebarCollapsed = localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
    } catch {}
    setCollapsed(sidebarCollapsed)
  }, [])

  function toggle() {
    const next = !collapsed
    sidebarCollapsed = next
    setCollapsed(next)
    setTooltipDismissed(true)
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
    } catch {}
  }

  const tooltipEvents = {
    onPointerEnter: () => setTooltipDismissed(false),
    onFocus: () => setTooltipDismissed(false),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === 'Escape') setTooltipDismissed(true)
    },
  }
  const toggleLabel = t(collapsed ? 'nav.expand' : 'nav.collapse')

  return (
    // Fixed to the viewport so it always fits the visible height; the spacer
    // keeps its room in the flex layout.
    <div
      className={`hidden shrink-0 transition-[width] duration-200 motion-reduce:transition-none md:block ${collapsed ? 'w-24' : 'w-64'}`}
    >
      <aside
        className={`on-bowl fixed inset-y-0 left-0 z-20 flex flex-col gap-8 py-8 [@media(max-height:560px)]:gap-3 [@media(max-height:560px)]:py-4 transition-[width,padding] duration-200 motion-reduce:transition-none ${collapsed ? 'w-24 px-4' : 'w-64 px-5'}`}
      >
        <div
          className={`flex items-center ${collapsed ? 'flex-col gap-4' : 'h-10 justify-between pl-3'}`}
        >
          {collapsed ? (
            <LogoMark className="size-10" />
          ) : (
            <span className="font-display text-3xl font-extrabold tracking-tight">
              <Logo />
            </span>
          )}
          <button
            type="button"
            onClick={toggle}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            aria-controls="desktop-navigation"
            {...tooltipEvents}
            className="group/sidebar-action relative hidden size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted lg:flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-5" aria-hidden="true" />
            )}
            <SidebarTooltip label={toggleLabel} dismissed={tooltipDismissed} />
          </button>
        </div>
        <nav id="desktop-navigation">
          <ul className="flex flex-col gap-1">
            {TABS.map(({ to, label, Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  activeOptions={{ exact: true }}
                  aria-label={t(label)}
                  {...tooltipEvents}
                  className={`group/sidebar-action relative flex items-center gap-3 rounded-full py-3 font-bold text-muted-foreground no-underline hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[status=active]:bg-bowl-foreground data-[status=active]:text-bowl ${collapsed ? 'justify-center px-0' : 'px-4'}`}
                >
                  <Icon className="size-5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                  {collapsed ? (
                    <SidebarTooltip label={t(label)} dismissed={tooltipDismissed} />
                  ) : (
                    t(label)
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <QuickPrefs
          variant="sidebar"
          collapsed={collapsed}
          className="mt-auto [@media(max-height:560px)]:hidden"
        />
        <button
          type="button"
          aria-label={t('settings.logout')}
          {...tooltipEvents}
          onClick={async () => {
            await logout()
            navigate({ to: '/welcome' })
          }}
          className={`group/sidebar-action relative -mt-4 [@media(max-height:560px)]:mt-auto flex items-center gap-3 rounded-full py-2.5 text-left font-bold text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${collapsed ? 'justify-center px-0' : 'px-4'}`}
        >
          <LogOut className="size-5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
          {collapsed ? (
            <SidebarTooltip label={t('settings.logout')} dismissed={tooltipDismissed} />
          ) : (
            t('settings.logout')
          )}
        </button>
      </aside>
    </div>
  )
}

function SidebarTooltip({ label, dismissed }: { label: string; dismissed: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 rounded-xl bg-popover px-3 py-2 text-sm font-semibold whitespace-nowrap text-popover-foreground shadow-lg ${dismissed ? 'invisible' : 'invisible group-hover/sidebar-action:visible group-hover/sidebar-action:delay-100 group-focus-visible/sidebar-action:visible'} transition-[visibility] duration-0 motion-reduce:transition-none`}
    >
      {label}
    </span>
  )
}

/** Fixed tab bar, padded for the iOS home indicator. Phones only. */
function BottomNav() {
  const { t } = useI18n()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 px-4 pb-[max(0.75rem,calc(env(safe-area-inset-bottom)-0.5rem))] md:hidden">
      <ul className="on-bowl mx-auto flex max-w-sm rounded-full p-1.5">
        {TABS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <Link
              to={to}
              activeOptions={{ exact: true }}
              className="group/tab flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[0.7rem] font-bold text-muted-foreground no-underline data-[status=active]:bg-bowl-foreground data-[status=active]:text-bowl"
            >
              <span className="flex h-7 items-center justify-center">
                <Icon className="size-[1.35rem]" strokeWidth={2.25} aria-hidden="true" />
              </span>
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
