import { Share2 } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '#/lib/preferences'
import { type DayLevel, dayKey, lastDays, MIN_FAST_HOURS, startOfDay } from '#/lib/stats'
import { capitalize, dateFormat, formatHours } from '#/lib/time'

const NARROW_DAY = { weekday: 'narrow' } as const
const LONG_DAY = { weekday: 'long', day: 'numeric', month: 'short' } as const
const MONTH = { month: 'long', year: 'numeric' } as const
// Any Monday; used to label a Monday-first week in the current locale.
const A_MONDAY = new Date(2024, 0, 1)

type TooltipAlign = 'start' | 'center' | 'end'

const TOOLTIP_ALIGN: Record<TooltipAlign, string> = {
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
}

/** Hover/focus tooltip for a day cell: date, hours fasted and level. */
function DayTooltip({
  date,
  hours,
  status,
  align = 'center',
}: {
  date: string
  hours: number
  status?: string
  align?: TooltipAlign
}) {
  return (
    <span
      role="tooltip"
      className={`pointer-events-none invisible absolute bottom-full z-30 mb-2 flex flex-col items-start rounded-lg border border-border bg-popover px-3 py-2 text-left text-xs font-semibold whitespace-nowrap text-popover-foreground opacity-0 shadow-md transition-opacity duration-100 group-hover/day:visible group-hover/day:opacity-100 group-focus-visible/day:visible group-focus-visible/day:opacity-100 motion-reduce:transition-none ${TOOLTIP_ALIGN[align]}`}
    >
      <span className="font-bold">{date}</span>
      <span className="text-muted-foreground">
        {hours > 0 ? formatHours(hours * 3_600_000) : '—'}
        {status ? ` · ${status}` : ''}
      </span>
    </span>
  )
}

function formatH(hours: number) {
  return `${hours.toFixed(1).replace('.0', '')}h`
}

/**
 * Hours fasted per day (by end date) over the last 7 days. A bar is solid when
 * that day's fast met its own goal; the dashed line is the current goal.
 */
export function WeeklyChart({
  hoursByDay,
  dayLevels,
  goalHours,
}: {
  hoursByDay: Map<string, number>
  dayLevels: Map<string, DayLevel>
  goalHours: number
}) {
  const { t, locale } = useI18n()
  const weekdayFmt = dateFormat(locale, NARROW_DAY)
  const dayFmt = dateFormat(locale, LONG_DAY)
  const days = lastDays(7)
  const values = days.map((d) => hoursByDay.get(dayKey(d)) ?? 0)
  const max = Math.max(24, goalHours, ...values)
  const [hover, setHover] = useState<number | null>(null)
  const active = hover ?? values.length - 1

  return (
    <figure className="glass-card rounded-3xl p-4">
      <figcaption className="flex items-baseline justify-between">
        <span className="font-display text-lg font-extrabold">{t('chart.last7')}</span>
        <span className="text-sm font-semibold text-muted-foreground tabular-nums">
          {capitalize(dayFmt.format(days[active]))} · {formatH(values[active])}
        </span>
      </figcaption>
      <div className="relative mt-4 h-36">
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-input"
          style={{ bottom: `${(goalHours / max) * 100}%` }}
        >
          <span className="absolute -top-4 right-0 text-[10px] font-bold text-muted-foreground">
            {goalHours}h
          </span>
        </div>
        <div className="absolute inset-0 flex items-end gap-[2px] border-b border-input">
          {values.map((v, i) => (
            <button
              key={dayKey(days[i])}
              type="button"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              aria-label={`${dayFmt.format(days[i])}: ${formatH(v)}`}
              className="flex h-full flex-1 items-end justify-center"
            >
              <span
                className="w-3/5 rounded-t-[4px] transition-opacity"
                style={{
                  height: `${(v / max) * 100}%`,
                  minHeight: v > 0 ? 4 : 0,
                  backgroundColor:
                    dayLevels.get(dayKey(days[i])) === 'goal'
                      ? 'var(--lagoon)'
                      : 'color-mix(in oklab, var(--lagoon) 40%, transparent)',
                  opacity: hover === null || hover === i ? 1 : 0.45,
                }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-1 flex gap-[2px]">
        {days.map((d) => (
          <span
            key={dayKey(d)}
            className="flex-1 text-center text-xs font-bold uppercase text-muted-foreground"
          >
            {weekdayFmt.format(d)}
          </span>
        ))}
      </div>
    </figure>
  )
}

const LEVEL_CLASS: Record<DayLevel, string> = {
  goal: 'bg-[var(--lagoon)] text-[var(--lagoon-foreground)]',
  min: 'bg-[var(--lagoon)]/25 text-foreground ring-1 ring-inset ring-[var(--lagoon)]/60',
}

/**
 * Month grid. Solid = a fast reached its goal that day; tinted = at least
 * MIN_FAST_HOURS; unmarked = no qualifying fast. Days are the fast's end date.
 */
export function MonthCalendar({
  dayLevels,
  hoursByDay,
  onShare,
}: {
  dayLevels: Map<string, DayLevel>
  hoursByDay: Map<string, number>
  /** Shares a summary of the month on screen. */
  onShare?: (month: Date) => Promise<void>
}) {
  const { t, locale } = useI18n()
  const monthFmt = dateFormat(locale, MONTH)
  const dayFmt = dateFormat(locale, LONG_DAY)
  const weekdayFmt = dateFormat(locale, NARROW_DAY)
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(A_MONDAY)
    d.setDate(d.getDate() + i)
    return { key: i, label: weekdayFmt.format(d) }
  })
  const [offset, setOffset] = useState(0)
  const [sharing, setSharing] = useState(false)
  const [shareError, setShareError] = useState(false)
  const today = startOfDay(new Date())
  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const leading = (first.getDay() + 6) % 7 // Monday-first
  const blanks = Array.from({ length: leading }, (_, i) => `blank-${first.getMonth()}-${i}`)
  const dates = Array.from(
    { length: daysInMonth },
    (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1),
  )

  return (
    <section className="glass-card rounded-3xl p-4">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOffset(offset - 1)}
          className="px-2 text-lg font-bold"
          aria-label={t('calendar.prev')}
        >
          ‹
        </button>
        <h2 className="font-display text-lg font-extrabold">
          {capitalize(monthFmt.format(first))}
        </h2>
        <button
          type="button"
          onClick={() => setOffset(offset + 1)}
          disabled={offset >= 0}
          className="px-2 text-lg font-bold disabled:opacity-30"
          aria-label={t('calendar.next')}
        >
          ›
        </button>
      </header>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {weekdays.map((w) => (
          <span key={w.key} className="text-xs font-bold uppercase text-muted-foreground">
            {w.label}
          </span>
        ))}
        {blanks.map((key) => (
          <span key={key} />
        ))}
        {dates.map((d) => {
          const key = dayKey(d)
          const level = dayLevels.get(key)
          const hours = hoursByDay.get(key) ?? 0
          const isToday = d.getTime() === today.getTime()
          const future = d > today
          const column = (leading + d.getDate() - 1) % 7
          const status = level
            ? level === 'goal'
              ? t('calendar.legendGoal')
              : t('calendar.legendMin', { h: MIN_FAST_HOURS })
            : undefined
          return (
            <span
              key={key}
              tabIndex={future ? undefined : 0}
              className={`group/day relative grid aspect-square place-items-center rounded-full text-sm font-bold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                level ? LEVEL_CLASS[level] : 'text-muted-foreground'
              } ${isToday && !level ? 'ring-2 ring-input' : ''}`}
            >
              {d.getDate()}
              {!future && (
                <DayTooltip
                  date={capitalize(dayFmt.format(d))}
                  hours={hours}
                  status={status}
                  align={column === 0 ? 'start' : column === 6 ? 'end' : 'center'}
                />
              )}
            </span>
          )
        })}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <span className={`size-3 rounded-full ${LEVEL_CLASS.goal}`} />
          {t('calendar.legendGoal')}
        </li>
        <li className="flex items-center gap-1.5">
          <span className={`size-3 rounded-full ${LEVEL_CLASS.min}`} />
          {t('calendar.legendMin', { h: MIN_FAST_HOURS })}
        </li>
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">{t('chart.byEndDay')}</p>
      {onShare && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={sharing}
            onClick={async () => {
              setSharing(true)
              setShareError(false)
              try {
                await onShare(first)
              } catch {
                setShareError(true)
              } finally {
                setSharing(false)
              }
            }}
            className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50"
          >
            <Share2 className="size-4" aria-hidden="true" />
            {t('share.button')}
          </button>
          {shareError && (
            <span role="alert" className="text-sm text-destructive">
              {t('share.error')}
            </span>
          )}
        </div>
      )}
    </section>
  )
}

/** Weeks shown in the heatmap: about six months. */
const HEATMAP_WEEKS = 26

const HEAT_CLASS = {
  none: 'bg-foreground/[0.07]',
  short: 'bg-[var(--lagoon)]/20',
  min: 'bg-[var(--lagoon)]/55',
  goal: 'bg-[var(--lagoon)]',
}

/**
 * GitHub-style grid of the last HEATMAP_WEEKS weeks, Monday-first columns.
 * Shade grows from a short fast to MIN_FAST_HOURS to the goal; by end day.
 */
export function FastingHeatmap({
  hoursByDay,
  dayLevels,
}: {
  hoursByDay: Map<string, number>
  dayLevels: Map<string, DayLevel>
}) {
  const { t, locale } = useI18n()
  const dayFmt = dateFormat(locale, LONG_DAY)
  const monthFmt = dateFormat(locale, { month: 'short' })
  const weekdayFmt = dateFormat(locale, { weekday: 'short' })
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(A_MONDAY)
    d.setDate(d.getDate() + i)
    return { key: i, text: capitalize(weekdayFmt.format(d)) }
  })
  const today = startOfDay(new Date())
  const firstMonday = new Date(today)
  firstMonday.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (HEATMAP_WEEKS - 1) * 7)
  const weeks = Array.from({ length: HEATMAP_WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(firstMonday)
      date.setDate(firstMonday.getDate() + w * 7 + d)
      return date
    }),
  )

  const shade = (date: Date) => {
    const key = dayKey(date)
    const level = dayLevels.get(key)
    if (level) return level
    return (hoursByDay.get(key) ?? 0) > 0 ? 'short' : 'none'
  }

  const legend = [
    ['none', t('heatmap.none')],
    ['short', t('heatmap.short', { h: MIN_FAST_HOURS })],
    ['min', t('calendar.legendMin', { h: MIN_FAST_HOURS })],
    ['goal', t('calendar.legendGoal')],
  ] as const

  return (
    <section className="glass-card rounded-3xl p-4">
      <h2 className="font-display text-lg font-extrabold">{t('heatmap.title')}</h2>
      <p className="text-xs text-muted-foreground">{t('heatmap.desc')}</p>
      <div className="mt-3 flex gap-[3px]">
        <div className="flex shrink-0 flex-col gap-[3px] pr-1 text-[9px] font-bold text-muted-foreground">
          <span className="h-3" />
          {weekdays.map((label, i) => (
            <span key={label.key} className="flex flex-1 items-center leading-none">
              {i % 2 === 0 ? label.text : ''}
            </span>
          ))}
        </div>
        {weeks.map((days, w) => {
          // Label a column when a month starts in it.
          const monthStart = days.find((d) => d.getDate() === 1)
          return (
            <div key={dayKey(days[0])} className="flex min-w-0 flex-1 flex-col gap-[3px]">
              {/* Label overflows to the right without widening its column. */}
              <span className="relative h-3 w-0 overflow-visible text-[9px] font-bold whitespace-nowrap text-muted-foreground">
                {monthStart ? capitalize(monthFmt.format(monthStart)) : ''}
              </span>
              {days.map((date) => {
                const future = date > today
                const level = shade(date)
                const hours = hoursByDay.get(dayKey(date)) ?? 0
                const status = level === 'none' ? undefined : legend.find(([l]) => l === level)?.[1]
                return (
                  <span
                    key={dayKey(date)}
                    tabIndex={future ? undefined : 0}
                    className={`group/day relative aspect-square rounded-[3px] hover:ring-1 hover:ring-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${future ? '' : HEAT_CLASS[level]}`}
                  >
                    {!future && (
                      <DayTooltip
                        date={capitalize(dayFmt.format(date))}
                        hours={hours}
                        status={status}
                        align={w < 4 ? 'start' : w >= HEATMAP_WEEKS - 4 ? 'end' : 'center'}
                      />
                    )}
                  </span>
                )
              })}
            </div>
          )
        })}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">
        {legend.map(([level, label]) => (
          <li key={level} className="flex items-center gap-1.5">
            <span className={`size-3 rounded-[3px] ${HEAT_CLASS[level]}`} />
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}
