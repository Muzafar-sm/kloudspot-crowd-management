import { describe, expect, it } from 'vitest'
import { addDays, dayRange, isoDayInZone, zonedMidnightUtc } from './time'

describe('time helpers', () => {
  it('computes local midnight in a fixed-offset zone', () => {
    // Dubai is UTC+4 → midnight 30 Oct local = 29 Oct 20:00 UTC.
    expect(new Date(zonedMidnightUtc('2026-10-30', 'Asia/Dubai')).toISOString()).toBe('2026-10-29T20:00:00.000Z')
  })

  it('handles DST zones', () => {
    // Los Angeles: PDT (UTC-7) in July, PST (UTC-8) in December.
    expect(new Date(zonedMidnightUtc('2026-07-01', 'America/Los_Angeles')).toISOString()).toBe('2026-07-01T07:00:00.000Z')
    expect(new Date(zonedMidnightUtc('2026-12-01', 'America/Los_Angeles')).toISOString()).toBe('2026-12-01T08:00:00.000Z')
  })

  it('formats the local day of an instant', () => {
    expect(isoDayInZone(Date.parse('2026-10-29T21:00:00Z'), 'Asia/Dubai')).toBe('2026-10-30')
    expect(isoDayInZone(Date.parse('2026-10-29T21:00:00Z'), 'UTC')).toBe('2026-10-29')
  })

  it('adds days across month boundaries', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('caps today’s range at now and uses full days otherwise', () => {
    const now = Date.parse('2026-12-14T10:00:00Z')
    const today = dayRange('2026-12-14', 'UTC', now)
    expect(today).toEqual({ fromUtc: Date.parse('2026-12-14T00:00:00Z'), toUtc: now, isToday: true })
    const past = dayRange('2026-12-13', 'UTC', now)
    expect(past.toUtc - past.fromUtc).toBe(86_400_000)
    expect(past.isToday).toBe(false)
  })
})
