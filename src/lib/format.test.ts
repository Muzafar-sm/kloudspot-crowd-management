import { describe, expect, it } from 'vitest'
import { formatDwell, formatDwellKpi, initials, percentChange } from './format'
import { pageItems } from './pagination'

describe('format helpers', () => {
  it('formats dwell durations', () => {
    expect(formatDwellKpi(8.5)).toBe('08min 30sec')
    expect(formatDwellKpi(75)).toBe('1h 15min')
    expect(formatDwell(20)).toBe('20 min')
    expect(formatDwell(125)).toBe('2 h 05 min')
  })

  it('computes percent change only when meaningful', () => {
    expect(percentChange(110, 100)).toBeCloseTo(10)
    expect(percentChange(5, 0)).toBeNull()
  })

  it('derives initials', () => {
    expect(initials('Rosa Cronin')).toBe('RC')
    expect(initials('Cher')).toBe('C')
    expect(initials('  ')).toBe('?')
  })
})

describe('pageItems', () => {
  it('lists all pages when few', () => {
    expect(pageItems(2, 5)).toEqual([1, 2, 3, 4, 5])
  })
  it('collapses with gaps', () => {
    expect(pageItems(1, 728)).toEqual([1, 2, 'gap', 728])
    expect(pageItems(50, 728)).toEqual([1, 'gap', 49, 50, 51, 'gap', 728])
    expect(pageItems(728, 728)).toEqual([1, 'gap', 727, 728])
  })
})
