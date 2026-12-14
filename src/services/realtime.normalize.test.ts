import { describe, expect, it } from 'vitest'
import { normalizeAlert, normalizeLiveOccupancy } from './realtime.normalize'

describe('normalizeAlert', () => {
  it('maps a flat entry alert', () => {
    const a = normalizeAlert(
      { action: 'entry', zoneId: 'z1', zoneName: 'HIGH Zone', siteId: 's1', severity: 'high', ts: 1_700_000_000_000 },
      1,
    )
    expect(a).toMatchObject({
      action: 'entry',
      severity: 'high',
      zoneId: 'z1',
      zoneName: 'HIGH Zone',
      siteId: 's1',
      eventTime: 1_700_000_000_000,
    })
  })

  it('handles nested zone/site objects, envelopes and string payloads', () => {
    const a = normalizeAlert(JSON.stringify({ data: { type: 'EXIT', zone: { name: 'Z', securityLevel: 'low' }, site: { id: 's2' } } }))
    expect(a).toMatchObject({ action: 'exit', zoneName: 'Z', siteId: 's2', severity: 'low' })
  })

  it('converts second-based timestamps to ms', () => {
    expect(normalizeAlert({ action: 'entry', siteId: 's', ts: 1_700_000_000 })?.eventTime).toBe(1_700_000_000_000)
  })

  it('rejects malformed payloads', () => {
    expect(normalizeAlert(null)).toBeNull()
    expect(normalizeAlert('not json')).toBeNull()
    expect(normalizeAlert([1, 2])).toBeNull()
    expect(normalizeAlert({ foo: 'bar' })).toBeNull()
  })

  it('falls back to unknown severity/action without throwing', () => {
    expect(normalizeAlert({ zoneName: 'Z', severity: 42 })).toMatchObject({ action: 'unknown', severity: 'unknown' })
  })
})

describe('normalizeLiveOccupancy', () => {
  it('reads common count fields', () => {
    expect(normalizeLiveOccupancy({ siteId: 's', occupancy: 12 })?.count).toBe(12)
    expect(normalizeLiveOccupancy({ siteId: 's', count: '7' })?.count).toBe(7)
    expect(normalizeLiveOccupancy({ zoneId: 'z', liveOccupancy: 3 })).toMatchObject({ zoneId: 'z', count: 3 })
  })

  it('rejects payloads without a valid count', () => {
    expect(normalizeLiveOccupancy({ siteId: 's' })).toBeNull()
    expect(normalizeLiveOccupancy({ siteId: 's', count: -1 })).toBeNull()
    expect(normalizeLiveOccupancy({ siteId: 's', count: 'abc' })).toBeNull()
    expect(normalizeLiveOccupancy(undefined)).toBeNull()
  })
})
