import { DayBar } from '#/components/bowl'
import { matchPlan, PLANS, type Plan } from '#/lib/plans'
import { useI18n } from '#/lib/preferences'

/** Preset schedules; picking one sets both the goal and the eating window. */
export function PlanPicker({
  fastHours,
  windowHours,
  onPick,
}: {
  fastHours: number
  windowHours: number
  onPick: (plan: Plan) => void
}) {
  const { t } = useI18n()
  const current = matchPlan(fastHours, windowHours)
  return (
    <div className="grid grid-cols-2 gap-2 sm:max-md:grid-cols-3 lg:grid-cols-3">
      {PLANS.map((p) => {
        const selected = current?.id === p.id
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onPick(p)}
            className={`flex flex-col gap-1.5 rounded-2xl p-3 text-left ${
              selected ? 'on-bowl' : 'bg-muted'
            }`}
          >
            <span className="font-display text-xl font-extrabold">
              {p.id === 'omad' ? 'OMAD' : p.id}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">
              {t('plans.detail', { f: p.fastHours, w: p.windowHours })}
            </span>
            <DayBar fastHours={p.fastHours} windowHours={p.windowHours} className="mt-auto" />
          </button>
        )
      })}
      <span
        className={`flex items-center justify-center rounded-2xl border-2 border-dashed p-3 text-center text-sm font-bold ${
          current ? 'border-input text-muted-foreground' : 'border-foreground'
        }`}
      >
        {t('plans.custom')}
      </span>
    </div>
  )
}
