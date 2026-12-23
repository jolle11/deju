import { cn } from '#/lib/utils'

/** The bowl follows the text color; decorative, so pair it with the name. Mirrors scripts/brand.mjs. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="80 80 352 354"
      aria-hidden="true"
      className={cn('size-[0.9em] shrink-0', className)}
    >
      <path
        fill="currentColor"
        d="M104 250H408a16 16 0 0 1 16 16a168 168 0 0 1-336 0a16 16 0 0 1 16-16Z"
      />
      <circle cx="256" cy="146" r="66" fill="var(--ball)" />
    </svg>
  )
}

/** Mark and name; size and font come from the parent. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-[0.3em]">
      <LogoMark />
      Deju
    </span>
  )
}
