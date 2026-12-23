import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import { Info } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppShell } from '#/components/app-shell'
import { Bowl } from '#/components/bowl'
import { Dialog } from '#/components/dialog'
import { FastDialog } from '#/components/fast-dialog'
import { Delayed, Skeleton } from '#/components/skeleton'
import { onCollectionChange } from '#/lib/live'
import {
  currentUser,
  currentUserId,
  type Fast,
  fasts,
  isLoggedIn,
  pb,
  USER_CACHE_PREFIX,
} from '#/lib/pb'
import {
  flushPendingStop,
  isNetworkError,
  readPendingStop,
  writePendingStop,
} from '#/lib/pending-stop'
import { currentLocale, type Translate, useI18n, usePrefs } from '#/lib/preferences'
import { dayKey, lastDays, recentDays } from '#/lib/stats'
import { capitalize, dateFormat, formatDate, formatDuration } from '#/lib/time'
import { cn } from '#/lib/utils'
import { ZONES, type Zone, zoneAt } from '#/lib/zones'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    if (!isLoggedIn())
      throw redirect({ to: '/$lang', params: { lang: currentLocale() }, replace: true })
    // First visit: ask for the fasting goal (0 = never chosen) and body tracking.
    const user = currentUser()
    if (!user?.targetHours || !user.bodyTracking) throw redirect({ to: '/onboarding' })
  },
  component: Home,
})

/** The running fast, the last finished one and every fast that ended this week. */
type RecentFasts = { active: Fast | null; lastEnded: Fast | null; week: Fast[] }

/** Days shown in the strip under the timer. */
const STRIP_DAYS = 7

const recentCacheKey = () => `${USER_CACHE_PREFIX}recent-fasts:${currentUserId()}`

function readRecentCache(): RecentFasts | null {
  try {
    const cached = JSON.parse(localStorage.getItem(recentCacheKey()) ?? 'null')
    // Ignore copies saved by older versions with a different shape.
    return cached && Array.isArray(cached.week) ? cached : null
  } catch {
    return null
  }
}

/**
 * The running fast (if any) plus the recent finished ones. Starts from the
 * copy saved on the last visit so the screen paints instantly, then refreshes.
 */
function useRecentFasts() {
  const [state, setState] = useState<RecentFasts | null>(readRecentCache)

  const load = useCallback(
    () =>
      flushPendingStop()
        .then(() =>
          Promise.all([
            fasts()
              .getList(1, 1, { filter: 'endedAt = ""', sort: '-startedAt', requestKey: null })
              .then((r) => r.items[0] ?? null),
            fasts()
              .getList(1, 1, { filter: 'endedAt != ""', sort: '-endedAt', requestKey: null })
              .then((r) => r.items[0] ?? null),
            fasts().getFullList({
              filter: pb.filter('endedAt != "" && endedAt >= {:since}', {
                since: lastDays(STRIP_DAYS)[0],
              }),
              sort: '-endedAt',
              requestKey: null,
            }),
          ]),
        )
        .then(([serverActive, lastEnded, week]) => {
          // A stop still queued offline wins over the server's stale copy.
          const active = serverActive?.id === readPendingStop()?.id ? null : serverActive
          const next = { active, lastEnded, week }
          setState(next)
          localStorage.setItem(recentCacheKey(), JSON.stringify(next))
        })
        .catch(() => setState((s) => s ?? { active: null, lastEnded: null, week: [] })),
    [],
  )

  useEffect(() => {
    load()
    // Collapse bursts of changes (e.g. an import) into a single refetch.
    let timer: ReturnType<typeof setTimeout> | undefined
    const scheduleLoad = () => {
      clearTimeout(timer)
      timer = setTimeout(load, 300)
    }
    window.addEventListener('online', load)
    // Keep every open device in sync.
    const unsubscribe = onCollectionChange('fasts', scheduleLoad)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('online', load)
      unsubscribe()
    }
  }, [load])

  /** Paint the new running fast right away; realtime/refetch confirms it. */
  function setActive(active: Fast | null) {
    setState((s) => ({ lastEnded: s?.lastEnded ?? null, week: s?.week ?? [], active }))
  }

  return {
    setActive,
    reload: load,
    fast: state?.active ?? null,
    lastEnded: state?.lastEnded ?? null,
    week: state?.week ?? [],
    loading: state === null,
  }
}

/** Ticks every second while enabled and the page is visible. */
function useNow(enabled: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!enabled) return
    let id: ReturnType<typeof setInterval> | undefined
    const sync = () => {
      clearInterval(id)
      if (document.visibilityState !== 'visible') return
      setNow(Date.now())
      id = setInterval(() => setNow(Date.now()), 1000)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [enabled])
  return now
}

function Home() {
  const { t, locale } = useI18n()
  const { targetHours, eatingWindowHours } = usePrefs()
  const { fast, lastEnded, week, loading, setActive, reload } = useRecentFasts()
  const now = useNow(Boolean(fast || lastEnded))
  const [dialog, setDialog] = useState<'edit-active' | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // The fast being created, so edits made before the server answers can wait for its id.
  const pendingCreate = useRef<Promise<Fast> | null>(null)

  async function start() {
    const draft = {
      user: currentUserId(),
      startedAt: new Date().toISOString(),
      endedAt: '',
      targetHours,
      note: '',
    }
    setNotice(null)
    setActive({ ...draft, id: '', collectionId: '', collectionName: 'fasts' } as Fast)
    const created = fasts().create<Fast>(draft)
    pendingCreate.current = created
    try {
      setActive(await created)
    } catch (err) {
      // Otherwise another device already started one; the reload shows it.
      if (isNetworkError(err)) setNotice(t('home.startError'))
      reload()
    } finally {
      if (pendingCreate.current === created) pendingCreate.current = null
    }
  }

  async function stop() {
    if (!fast) return
    const active = fast
    const endedAt = new Date().toISOString()
    setActive(null)
    setNotice(null)
    try {
      const id = active.id || (await pendingCreate.current)?.id
      if (!id) throw new Error(t('common.saveError'))
      try {
        await fasts().update(id, { endedAt })
      } catch (err) {
        if (!isNetworkError(err)) throw err
        // Keep the real end time and send it once back online.
        writePendingStop({ id, endedAt })
        setNotice(t('home.stopQueued'))
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t('common.saveError'))
    } finally {
      reload()
    }
  }

  if (loading) return <HomeSkeleton />

  const elapsed = fast ? now - new Date(fast.startedAt).getTime() : 0
  const goalMs = fast ? fast.targetHours * 3_600_000 : 0
  const progress = fast ? Math.min(1, elapsed / goalMs) : 0
  const { zone, next } = zoneAt(elapsed)
  // Between fasts the bar shows how much of the eating window has gone by.
  const windowProgress =
    lastEnded && eatingWindowHours > 0
      ? Math.min(1, (now - new Date(lastEnded.endedAt).getTime()) / (eatingWindowHours * 3_600_000))
      : undefined

  return (
    <AppShell>
      <div className={HOME_LAYOUT}>
        <Bowl
          food={fast && progress < 1 ? 'waiting' : 'inside'}
          progress={fast ? progress : windowProgress}
          color={fast ? zone.color : undefined}
          syncing={fast?.id === ''}
          className={BOWL_SIZE}
        >
          {fast ? (
            <>
              <span className={BOWL_LABEL}>
                {progress >= 1 ? t('home.goalReached') : t('home.fastOf', { h: fast.targetHours })}
              </span>
              <span className={TIMER_CLASS}>{formatDuration(elapsed)}</span>
              {progress >= 1 ? (
                <span className={BOWL_NOTE}>+{formatDuration(elapsed - goalMs)}</span>
              ) : (
                <NextMilestone
                  t={t}
                  locale={locale}
                  startedAt={fast.startedAt}
                  elapsed={elapsed}
                  targetHours={fast.targetHours}
                />
              )}
            </>
          ) : (
            <IdleStatus
              t={t}
              lastEnded={lastEnded}
              targetHours={targetHours}
              eatingWindowHours={eatingWindowHours}
              now={now}
            />
          )}
        </Bowl>
        {/* Announces milestones to screen readers; the ticking timer itself stays silent. */}
        <p aria-live="polite" className="sr-only">
          {fast && (progress >= 1 ? t('home.goalReached') : t(`zone.${zone.id}`))}
        </p>
        <div className="flex w-full max-w-md flex-col items-center gap-3 md:gap-4 lg:gap-6">
          {fast && <ZoneCard t={t} zone={zone} next={next} elapsed={elapsed} />}
          {lastEnded && <StreakStrip t={t} locale={locale} items={week} />}
          {notice && (
            <p role="alert" className="text-center text-sm font-semibold text-destructive">
              {notice}
            </p>
          )}
          {fast ? (
            <>
              <button
                type="button"
                onClick={() => setDialog('edit-active')}
                className="text-sm font-semibold text-muted-foreground"
              >
                {t('home.startedAt', { date: formatDate(fast.startedAt, locale) })} ·{' '}
                <span className="underline">{t('home.edit')}</span>
              </button>
              <button
                type="button"
                onClick={stop}
                className="w-full rounded-full bg-destructive px-6 py-4 text-lg font-extrabold text-destructive-foreground"
              >
                {t('home.stop')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={start}
              className="w-full rounded-full bg-primary px-6 py-4 text-lg font-extrabold text-primary-foreground"
            >
              {t('home.start')}
            </button>
          )}
        </div>
      </div>
      {fast && dialog && (
        <FastDialog
          fast={fast}
          mode={dialog}
          onClose={() => setDialog(null)}
          onSave={async (patch) => {
            const id = fast.id || (await pendingCreate.current)?.id
            if (!id) throw new Error(t('common.saveError'))
            await fasts().update(id, patch)
            if (patch.endedAt) setActive(null)
            reload()
          }}
        />
      )}
    </AppShell>
  )
}

function HomeSkeleton() {
  return (
    <AppShell>
      <Delayed>
        <div className={HOME_LAYOUT}>
          <Bowl food="inside" className={BOWL_SIZE}>
            <Skeleton className="h-14 w-40" />
            <Skeleton className="mt-2 h-4 w-24" />
          </Bowl>
          <div className="flex w-full max-w-md flex-col gap-4 lg:gap-6">
            <Skeleton className="h-24 rounded-[1.75rem]" />
            <Skeleton className="h-15 rounded-full" />
          </div>
        </div>
      </Delayed>
    </AppShell>
  )
}

const HOME_LAYOUT =
  'grid flex-1 content-center items-center justify-items-center gap-4 md:gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12'
/**
 * On phones the bowl takes the height left by the safe areas and everything
 * else (`--rest`), so the main button is never pushed under the tab bar. Short
 * screens hide the streak strip and so need to reserve less.
 */
const BOWL_SIZE =
  '[--rest:29rem] [@media(max-height:700px)]:[--rest:26rem] max-md:w-[clamp(13rem,calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-var(--rest)),20rem)] md:max-w-md lg:max-w-[34rem]'
const TIMER_CLASS =
  'font-display text-[15cqw] leading-none font-extrabold tracking-tight tabular-nums'

const BOWL_LABEL = 'text-xs font-bold text-muted-foreground md:text-sm'
/** Last line in the bowl, where it narrows. */
const BOWL_NOTE =
  'max-w-44 text-[clamp(0.625rem,4.6cqw,0.75rem)] font-semibold text-balance text-muted-foreground tabular-nums md:max-w-60 md:text-sm'

const STRIP_CLASS = {
  goal: 'bg-goal text-goal-foreground',
  min: 'bg-min text-min-foreground',
  none: 'bg-muted text-muted-foreground',
}

/**
 * The last STRIP_DAYS calendar days, oldest to newest, by the day fasts end:
 * filled when a fast met its goal, tinted when it reached MIN_FAST_HOURS,
 * outlined otherwise (including days without any fast).
 */
function StreakStrip({ t, locale, items }: { t: Translate; locale: string; items: Fast[] }) {
  const days = recentDays(items, STRIP_DAYS)
  return (
    <Link
      to="/history"
      className="surface flex w-full justify-between [@media(max-height:700px)_and_(max-width:767px)]:hidden px-4 py-3 no-underline sm:px-5 sm:py-4"
      aria-label={t('home.recent')}
    >
      {days.map(({ date, level }) => (
        <span
          key={dayKey(date)}
          className="flex flex-col items-center gap-1"
          title={capitalize(date.toLocaleDateString(locale, { dateStyle: 'full' }))}
        >
          <span
            className={`grid size-9 place-items-center rounded-full text-xs font-extrabold tabular-nums ${
              STRIP_CLASS[level ?? 'none']
            }`}
          >
            {date.getDate()}
          </span>
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            {date.toLocaleDateString(locale, { weekday: 'narrow' })}
          </span>
        </span>
      ))}
    </Link>
  )
}

/** Between fasts: counts up from the end of the last one. */
function IdleStatus({
  t,
  lastEnded,
  targetHours,
  eatingWindowHours,
  now,
}: {
  t: Translate
  lastEnded: Fast | null
  targetHours: number
  eatingWindowHours: number
  now: number
}) {
  if (!lastEnded) {
    return (
      <>
        <span className="font-display text-6xl leading-none font-extrabold tracking-tight lg:text-8xl">
          {targetHours}h
        </span>
        <span className="text-sm font-semibold text-muted-foreground">{t('home.ready')}</span>
      </>
    )
  }
  const since = now - new Date(lastEnded.endedAt).getTime()
  const untilNext = eatingWindowHours * 3_600_000 - since
  return (
    <>
      <span className={BOWL_LABEL}>{t('home.sinceLast')}</span>
      <span className={TIMER_CLASS}>{formatDuration(since)}</span>
      {eatingWindowHours > 0 && (
        <span className={BOWL_NOTE}>
          {untilNext > 0
            ? t('home.nextFastIn', { t: formatDuration(untilNext) })
            : t('home.timeToFast')}
        </span>
      )}
    </>
  )
}

function ZoneCard({
  t,
  zone,
  next,
  elapsed,
}: {
  t: Translate
  zone: Zone
  next?: Zone
  elapsed: number
}) {
  const [open, setOpen] = useState(false)
  const name = t(`zone.${zone.id}`)
  return (
    <div className="surface flex w-full flex-col gap-3 px-5 py-4">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <span className="font-display text-xl font-extrabold">{name}</span>
          {next && (
            <p className="text-sm font-semibold text-muted-foreground tabular-nums">
              {t('home.nextZoneIn', {
                zone: t(`zone.${next.id}`),
                t: formatDuration(next.fromHours * 3_600_000 - elapsed),
              })}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('zone.infoFor', { zone: name })}
          className="btn-soft grid size-11 shrink-0 place-items-center rounded-full active:scale-95"
        >
          <Info className="size-5" aria-hidden="true" />
        </button>
      </div>
      {/* One segment per stage, colored up to the current one. */}
      <div className="flex gap-1" aria-hidden="true">
        {ZONES.map((z) => (
          <span
            key={z.id}
            className="h-2 flex-1 rounded-full bg-muted"
            style={elapsed >= z.fromHours * 3_600_000 ? { backgroundColor: z.color } : undefined}
          />
        ))}
      </div>
      {open && <ZoneInfoDialog t={t} zone={zone} onClose={() => setOpen(false)} />}
    </div>
  )
}

function ZoneInfoDialog({ t, zone, onClose }: { t: Translate; zone: Zone; onClose: () => void }) {
  const i = ZONES.indexOf(zone)
  const steps = [
    { label: t('zone.previous'), z: ZONES[i - 1] },
    { label: t('zone.current'), z: zone, current: true },
    { label: t('zone.next'), z: ZONES[i + 1] },
  ].filter((s): s is { label: string; z: Zone; current?: boolean } => !!s.z)
  return (
    <Dialog title={t('zone.info')} onClose={onClose}>
      <ol className="flex flex-col gap-2">
        {steps.map(({ label, z, current }) => (
          <li
            key={z.id}
            className={cn('rounded-2xl px-4 py-3', current ? 'bg-muted' : 'border border-input')}
          >
            <div className="flex items-center gap-2">
              <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: z.color }} />
              <span className="flex-1 font-display text-lg font-extrabold">
                {t(`zone.${z.id}`)}
              </span>
              <span className="text-xs font-bold text-muted-foreground">{label}</span>
            </div>
            <p className="mt-1 text-xs font-bold text-muted-foreground tabular-nums">
              {t('zone.from', { h: z.fromHours })}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{t(`zone.${z.id}.desc`)}</p>
          </li>
        ))}
      </ol>
      <button
        type="button"
        data-dialog-initial-focus
        onClick={onClose}
        className="rounded-full bg-primary px-4 py-3 font-bold text-primary-foreground"
      >
        {t('common.close')}
      </button>
    </Dialog>
  )
}

/** Hours where a fast already counts (12h minimum, then 13h), before the user's goal. */
const MILESTONE_HOURS = [12, 13]

/**
 * Next milestone: 12h, then 13h, then the goal. Counts down to the first one;
 * past it, says at what time of day the next one is reached.
 */
function NextMilestone({
  t,
  locale,
  startedAt,
  elapsed,
  targetHours,
}: {
  t: Translate
  locale: string
  startedAt: string
  elapsed: number
  targetHours: number
}) {
  const h = MILESTONE_HOURS.find((m) => m < targetHours && m * 3_600_000 > elapsed) ?? targetHours
  const firstReached = elapsed >= Math.min(MILESTONE_HOURS[0], targetHours) * 3_600_000
  const at = new Date(new Date(startedAt).getTime() + h * 3_600_000)
  return (
    <span className={BOWL_NOTE}>
      {firstReached
        ? t('home.hourAt', {
            h,
            time: dateFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(at),
          })
        : t('home.untilHour', { h, t: formatDuration(h * 3_600_000 - elapsed) })}
    </span>
  )
}
