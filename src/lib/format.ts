const numberFmt = new Intl.NumberFormat('en-US')
const fmtCache = new Map<string, Intl.DateTimeFormat>()

function cached(key: string, make: () => Intl.DateTimeFormat): Intl.DateTimeFormat {
  let f = fmtCache.get(key)
  if (!f) {
    f = make()
    fmtCache.set(key, f)
  }
  return f
}

export function formatNumber(value: number): string {
  return numberFmt.format(Math.round(value))
}

const averageFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** Averages keep one decimal (e.g. "63.2") — the API returns hourly means. */
export function formatAverage(value: number): string {
  return averageFmt.format(value)
}

/** "08min 30sec" style used by the design for the dwell KPI. */
export function formatDwellKpi(minutes: number): string {
  const totalSec = Math.round(minutes * 60)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}h ${pad(m)}min` : `${pad(m)}min ${pad(s)}sec`
}

/** Compact dwell for table cells: "45 min", "2 h 05 min". */
export function formatDwell(minutes: number): string {
  const total = Math.round(minutes)
  if (total < 60) return `${total} min`
  const h = Math.floor(total / 60)
  return `${h} h ${String(total % 60).padStart(2, '0')} min`
}

export function formatTime(utcMs: number, timeZone: string): string {
  return cached(`t|${timeZone}`, () =>
    new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }),
  ).format(utcMs)
}

export function formatHour(utcMs: number, timeZone: string): string {
  return cached(`h|${timeZone}`, () =>
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  ).format(utcMs)
}

export function formatDate(utcMs: number, timeZone: string): string {
  return cached(`d|${timeZone}`, () =>
    new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric', year: 'numeric' }),
  ).format(utcMs)
}

export function formatDateTime(utcMs: number, timeZone: string): string {
  return `${formatDate(utcMs, timeZone)}, ${formatTime(utcMs, timeZone)}`
}

/** Human label for a `YYYY-MM-DD` day (no timezone shift). */
export function formatIsoDay(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }).format(
    Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1),
  )
}

export function formatRelative(utcMs: number, now = Date.now()): string {
  const sec = Math.max(0, Math.round((now - utcMs) / 1000))
  if (sec < 10) return 'just now'
  if (sec < 60) return `${sec}s ago`
  const min = Math.round(sec / 60)
  if (min < 60) return `${min}m ago`
  return `${Math.round(min / 60)}h ago`
}

/** Percent change between two API values; null when not meaningful. */
export function percentChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null
  return ((current - previous) / previous) * 100
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase() || '?'
}
