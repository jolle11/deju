import { ZONE_START_HOURS, type ZoneId } from '../../worker/src/zone-starts.ts'

export type Zone = {
  /** Also the i18n key: `zone.<id>` and `zone.<id>.desc` */
  id: ZoneId
  fromHours: number
  color: string
}

/** Color per zone, warming up as the fast goes on. */
const ZONE_COLORS: Record<ZoneId, string> = {
  anabolic: '#9db5a8',
  catabolic: '#ffc83a',
  'fat-burning': '#ff8a3c',
  ketosis: '#ff6a48',
  'deep-ketosis': '#dd86b8',
}

/** Metabolic phases shown on the timer; start hours are shared with the worker. */
export const ZONES: Zone[] = (Object.keys(ZONE_START_HOURS) as ZoneId[])
  .map((id) => ({
    id,
    fromHours: ZONE_START_HOURS[id],
    color: ZONE_COLORS[id],
  }))
  .sort((a, b) => a.fromHours - b.fromHours)

export function zoneAt(elapsedMs: number) {
  const hours = elapsedMs / 3_600_000
  let index = 0
  ZONES.forEach((z, i) => {
    if (hours >= z.fromHours) index = i
  })
  return { zone: ZONES[index], next: ZONES[index + 1] as Zone | undefined }
}
