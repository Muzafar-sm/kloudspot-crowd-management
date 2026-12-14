/**
 * Timezone helpers. Analytics are bucketed in the site's timezone, so "today"
 * and all displayed times are computed in that zone rather than the browser's.
 */

const partsCache = new Map<string, Intl.DateTimeFormat>()

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = partsCache.get(timeZone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    partsCache.set(timeZone, f)
  }
  return f
}

interface WallTime {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

function wallTime(utcMs: number, timeZone: string): WallTime {
  const out: Record<string, number> = {}
  for (const p of partsFormatter(timeZone).formatToParts(utcMs)) {
    if (p.type !== 'literal') out[p.type] = Number(p.value)
  }
  return {
    year: out.year ?? 1970,
    month: out.month ?? 1,
    day: out.day ?? 1,
    hour: out.hour ?? 0,
    minute: out.minute ?? 0,
    second: out.second ?? 0,
  }
}

/** Offset (ms) of `timeZone` from UTC at the given instant. */
function tzOffset(utcMs: number, timeZone: string): number {
  const w = wallTime(utcMs, timeZone)
  const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second)
  return asUtc - Math.floor(utcMs / 1000) * 1000
}

/** UTC instant of local midnight for a `YYYY-MM-DD` day in `timeZone`. */
export function zonedMidnightUtc(isoDay: string, timeZone: string): number {
  const [y, m, d] = isoDay.split('-').map(Number)
  const guess = Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1)
  const first = guess - tzOffset(guess, timeZone)
  // Re-check once to handle DST transitions around midnight.
  return guess - tzOffset(first, timeZone)
}

/** `YYYY-MM-DD` for the given instant in `timeZone`. */
export function isoDayInZone(utcMs: number, timeZone: string): string {
  const w = wallTime(utcMs, timeZone)
  return `${w.year}-${String(w.month).padStart(2, '0')}-${String(w.day).padStart(2, '0')}`
}

export function addDays(isoDay: string, days: number): string {
  const [y, m, d] = isoDay.split('-').map(Number)
  const dt = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + days))
  return dt.toISOString().slice(0, 10)
}

export interface DayRange {
  fromUtc: number
  toUtc: number
  /** True when the day is today in the site timezone (range ends at "now"). */
  isToday: boolean
}

/**
 * Range for a whole local day. For today the range ends at the current
 * instant so comparisons with yesterday cover the same elapsed time.
 */
export function dayRange(isoDay: string, timeZone: string, now = Date.now()): DayRange {
  const fromUtc = zonedMidnightUtc(isoDay, timeZone)
  const nextMidnight = zonedMidnightUtc(addDays(isoDay, 1), timeZone)
  const isToday = isoDay === isoDayInZone(now, timeZone)
  return { fromUtc, toUtc: isToday ? Math.min(now, nextMidnight) : nextMidnight, isToday }
}
