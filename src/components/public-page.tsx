import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

/** Full-width band; its content lines up with the header and footer. */
export function Band({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={cn('px-6 py-12 md:px-8 lg:py-20', className)}>
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </section>
  )
}

/** Inner public page: title on the brand field, content below. */
export function PublicPage({
  title,
  intro,
  back,
  children,
}: {
  title: string
  intro?: string
  back?: ReactNode
  children: ReactNode
}) {
  return (
    <article>
      <header className="on-field px-6 pt-6 pb-12 md:px-8 lg:pt-12 lg:pb-16">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex max-w-3xl flex-col gap-4">
            {back}
            <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl lg:text-7xl">
              {title}
            </h1>
            {intro && <p className="max-w-2xl text-lg text-muted-foreground">{intro}</p>}
          </div>
        </div>
      </header>
      <div className="px-6 py-10 md:px-8 lg:py-16">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">{children}</div>
      </div>
    </article>
  )
}
