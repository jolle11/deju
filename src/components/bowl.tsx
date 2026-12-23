import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

const RIM_Y = 190
const BALL_R = 48
const BAR = { x: 64, y: 214, width: 272, height: 12 }

/** Height of the food for each moment, from high above the bowl to inside it. */
const ballY = {
  waiting: (progress: number) => BALL_R + 2 + progress * (RIM_Y - 2 * BALL_R - 2),
  inside: RIM_Y - 12,
}

/**
 * The logo as a timer. While fasting, the food comes down towards the bowl and
 * lands in it at the goal; between fasts it stays inside.
 */
export function Bowl({
  progress,
  food,
  color = 'var(--ball)',
  bar = true,
  syncing = false,
  className,
  children,
}: {
  /** 0..1: how close the food is, also drawn as a bar under the rim. */
  progress?: number
  bar?: boolean
  food: 'waiting' | 'inside'
  /** Bar color. */
  color?: string
  /** Not yet saved on the server: pulse the track as a quiet hint. */
  syncing?: boolean
  className?: string
  children?: ReactNode
}) {
  const inside = food === 'inside'
  return (
    <div className={cn('@container relative aspect-[400/388] w-full', className)}>
      <svg
        viewBox="0 0 400 388"
        className="absolute inset-0 size-full overflow-visible"
        aria-hidden="true"
      >
        <g className={inside ? 'bowl-drop' : undefined}>
          <circle
            cx="200"
            r={BALL_R}
            fill="var(--ball)"
            style={{
              cy: inside ? ballY.inside : ballY.waiting(progress ?? 0),
              transition: 'cy 1s ease-out',
            }}
          />
        </g>
        <path
          fill="var(--bowl)"
          d={`M36 ${RIM_Y}H364a16 16 0 0 1 16 16a180 180 0 0 1-360 0a16 16 0 0 1 16-16Z`}
        />
        {bar && progress !== undefined && (
          <>
            <rect
              {...BAR}
              rx="6"
              fill="var(--on-bowl)"
              className={cn('opacity-20', syncing && 'animate-pulse')}
            />
            <rect
              {...BAR}
              width={progress > 0 ? Math.max(BAR.height, BAR.width * progress) : 0}
              rx="6"
              style={{ fill: color, transition: 'width 1s ease-out, fill 1s ease-out' }}
            />
          </>
        )}
      </svg>
      <div className="on-bowl absolute inset-x-[12%] top-[60%] flex flex-col items-center gap-0.5 !bg-transparent text-center">
        {children}
      </div>
    </div>
  )
}

/** One day split into fasting and eating hours. */
export function DayBar({
  fastHours,
  windowHours,
  className,
}: {
  fastHours: number
  windowHours: number
  className?: string
}) {
  return (
    <span className={cn('flex h-2.5 w-full gap-0.5', className)} aria-hidden="true">
      <span className="rounded-full bg-current" style={{ flex: fastHours }} />
      <span className="rounded-full bg-[var(--ball)]" style={{ flex: windowHours }} />
    </span>
  )
}
