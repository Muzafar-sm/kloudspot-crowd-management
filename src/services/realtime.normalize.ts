import type { AlertAction, AlertSeverity, CrowdAlert, LiveOccupancyUpdate } from '@/types/realtime'

/**
 * Socket payload normalisation.
 *
 * The event names (`alert`, `live_occupancy`) and their meaning come from the
 * problem statement, but neither Swagger nor any accessible document defines
 * the payload fields, and the staging simulator could not be started to
 * observe them (403 for the test account). Rather than trusting one guessed
 * shape, these functions accept the common field spellings, validate types,
 * and drop anything malformed. Adjust the candidate keys here once the real
 * payload is confirmed — nothing else in the app needs to change.
 */

type Rec = Record<string, unknown>

function isRecord(v: unknown): v is Rec {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** Unwraps `{ data: {...} }` / `{ payload: {...} }` envelopes and JSON strings. */
function unwrap(raw: unknown): Rec | null {
  let value = raw
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return null
    }
  }
  if (!isRecord(value)) return null
  for (const key of ['data', 'payload']) {
    const inner = value[key]
    if (isRecord(inner)) return { ...value, ...inner }
  }
  return value
}

function pickString(o: Rec, keys: string[]): string | null {
  for (const k of keys) {
    const v = o[k]
    if (typeof v === 'string' && v.trim()) return v.trim()
    if (typeof v === 'number' && Number.isFinite(v)) return String(v)
  }
  return null
}

function pickNumber(o: Rec, keys: string[]): number | null {
  for (const k of keys) {
    const v = o[k]
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN
    if (Number.isFinite(n)) return n
  }
  return null
}

function pickTime(o: Rec): number | null {
  const n = pickNumber(o, ['ts', 'timestamp', 'eventTime', 'utc', 'time', 'tsUtc'])
  if (n !== null) return n < 1e12 ? n * 1000 : n
  const s = pickString(o, ['timestamp', 'time', 'createdAt'])
  const parsed = s ? Date.parse(s) : NaN
  return Number.isFinite(parsed) ? parsed : null
}

function nested(o: Rec, key: string): Rec | null {
  const v = o[key]
  return isRecord(v) ? v : null
}

function toAction(v: string | null): AlertAction {
  const s = v?.toLowerCase() ?? ''
  if (s.includes('entry') || s.includes('enter') || s === 'in') return 'entry'
  if (s.includes('exit') || s === 'out' || s.includes('leave')) return 'exit'
  return 'unknown'
}

function toSeverity(v: string | null): AlertSeverity {
  const s = v?.toLowerCase() ?? ''
  if (s === 'high' || s === 'critical') return 'high'
  if (s === 'medium' || s === 'moderate' || s === 'warning') return 'medium'
  if (s === 'low' || s === 'info') return 'low'
  return 'unknown'
}

let seq = 0

export function normalizeAlert(raw: unknown, receivedAt = Date.now()): CrowdAlert | null {
  const o = unwrap(raw)
  if (!o) return null
  const zone = nested(o, 'zone')
  const site = nested(o, 'site')
  const action = toAction(pickString(o, ['action', 'actionType', 'type', 'eventType', 'event', 'direction']))
  const zoneName = pickString(o, ['zoneName']) ?? (zone ? pickString(zone, ['name', 'zoneName']) : pickString(o, ['zone']))
  const siteName = pickString(o, ['siteName']) ?? (site ? pickString(site, ['name', 'siteName']) : null)
  const zoneId = pickString(o, ['zoneId']) ?? (zone ? pickString(zone, ['zoneId', 'id']) : null)
  const siteId = pickString(o, ['siteId']) ?? (site ? pickString(site, ['siteId', 'id']) : pickString(o, ['site']))
  // An alert with no recognisable content is treated as malformed.
  if (action === 'unknown' && !zoneName && !zoneId && !siteId) return null
  seq += 1
  return {
    id: `${receivedAt}-${seq}`,
    action,
    severity: toSeverity(
      pickString(o, ['severity', 'level', 'securityLevel']) ?? (zone ? pickString(zone, ['securityLevel']) : null),
    ),
    siteId,
    siteName,
    zoneId,
    zoneName,
    personName: pickString(o, ['personName', 'name', 'visitorName']),
    receivedAt,
    eventTime: pickTime(o),
  }
}

export function normalizeLiveOccupancy(raw: unknown, receivedAt = Date.now()): LiveOccupancyUpdate | null {
  const o = unwrap(raw)
  if (!o) return null
  const count = pickNumber(o, [
    'liveOccupancy',
    'occupancy',
    'count',
    'current',
    'currentOccupancy',
    'occupancyCount',
    'value',
    'total',
    'people',
  ])
  if (count === null || count < 0) return null
  const zone = nested(o, 'zone')
  const site = nested(o, 'site')
  return {
    siteId: pickString(o, ['siteId']) ?? (site ? pickString(site, ['siteId', 'id']) : pickString(o, ['site'])),
    zoneId:
      pickString(o, ['zoneId', 'floorId']) ?? (zone ? pickString(zone, ['zoneId', 'id']) : pickString(o, ['zone', 'floor'])),
    count,
    eventTime: pickTime(o),
    receivedAt,
  }
}
