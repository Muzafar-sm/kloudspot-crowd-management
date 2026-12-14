import { useMemo } from 'react'
import { analyticsService } from '@/services/analytics.service'
import { addDays, dayRange } from '@/lib/time'
import type { Site } from '@/types/api'
import { useAsync } from './useAsync'

/**
 * All Overview requests for the selected site/day, fired in parallel.
 * Comparison values come from the same endpoints for the previous day over
 * the same elapsed window — no client-side fabrication.
 */
export function useOverviewData(site: Site | null, day: string) {
  const range = useMemo(() => (site ? dayRange(day, site.timezone) : null), [site, day])
  const prevRange = useMemo(() => {
    if (!site || !range) return null
    const prev = dayRange(addDays(day, -1), site.timezone)
    return { fromUtc: prev.fromUtc, toUtc: prev.fromUtc + (range.toUtc - range.fromUtc) }
  }, [site, day, range])

  const siteId = site?.siteId ?? null
  const key = [siteId, range?.fromUtc, range?.toUtc]

  const kpis = useAsync(
    siteId && range
      ? async (signal) => {
          const req = { siteId, fromUtc: range.fromUtc, toUtc: range.toUtc }
          const [footfall, dwell] = await Promise.all([
            analyticsService.footfall(req, signal),
            analyticsService.dwell(req, signal),
          ])
          return { footfall, dwell }
        }
      : null,
    key,
  )

  // Comparison figures are requested only after the headline KPIs arrive so
  // they don't compete with them on a slow backend; a failure here only
  // hides the comparison line.
  const kpisReady = kpis.data !== null && !kpis.loading
  const previous = useAsync(
    siteId && prevRange && kpisReady
      ? async (signal) => {
          const req = { siteId, ...prevRange }
          const [footfall, dwell] = await Promise.all([
            analyticsService.footfall(req, signal).catch(() => null),
            analyticsService.dwell(req, signal).catch(() => null),
          ])
          return { footfall, dwell }
        }
      : null,
    [...key, kpisReady],
  )

  const occupancy = useAsync(
    siteId && range
      ? (signal) => analyticsService.occupancy({ siteId, fromUtc: range.fromUtc, toUtc: range.toUtc }, signal)
      : null,
    key,
  )

  const demographics = useAsync(
    siteId && range
      ? (signal) => analyticsService.demographics({ siteId, fromUtc: range.fromUtc, toUtc: range.toUtc }, signal)
      : null,
    key,
  )

  return { range, kpis, previous, occupancy, demographics }
}
