import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSite } from '@/context/SiteContext'
import { useAsync } from '@/hooks/useAsync'
import { useSlowFlag } from '@/hooks/useSlowFlag'
import { SlowNotice } from '@/components/ui/SlowNotice'
import { analyticsService } from '@/services/analytics.service'
import { dayRange } from '@/lib/time'
import { formatNumber } from '@/lib/format'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { PageHeader } from '@/components/layout/PageHeader'
import { DayPicker } from '@/components/layout/DayPicker'
import { SiteGate } from '@/components/layout/SiteGate'
import { EntriesTable } from '@/components/entries/EntriesTable'
import { Pagination } from '@/components/entries/Pagination'
import type { Site } from '@/types/api'

const PAGE_SIZES = [10, 25, 50] as const
const DEFAULT_SIZE = 10

export default function CrowdEntries() {
  return <SiteGate>{(site) => <EntriesContent site={site} />}</SiteGate>
}

function readInt(value: string | null, fallback: number): number {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : fallback
}

function EntriesContent({ site }: { site: Site }) {
  const { day, isToday } = useSite()
  const [params, setParams] = useSearchParams()
  const page = readInt(params.get('page'), 1)
  const sizeParam = readInt(params.get('size'), DEFAULT_SIZE)
  const pageSize = (PAGE_SIZES as readonly number[]).includes(sizeParam) ? sizeParam : DEFAULT_SIZE

  // Range is fixed per site/day so paging does not shift the window.
  const range = useMemo(() => dayRange(day, site.timezone), [day, site.timezone])

  const setPage = (p: number, size = pageSize) => {
    const next = new URLSearchParams(params)
    next.set('page', String(p))
    next.set('size', String(size))
    setParams(next, { replace: p === page })
  }

  // Reset to page 1 when the site or day changes (not on first mount).
  const scope = `${site.siteId}|${day}`
  const prevScope = useRef(scope)
  useEffect(() => {
    if (prevScope.current !== scope) {
      prevScope.current = scope
      const next = new URLSearchParams(params)
      next.set('page', '1')
      setParams(next, { replace: true })
    }
  }, [scope, params, setParams])

  const result = useAsync(
    (signal) =>
      analyticsService.entryExit(
        { siteId: site.siteId, fromUtc: range.fromUtc, toUtc: range.toUtc, pageSize, pageNumber: page },
        signal,
      ),
    [site.siteId, range.fromUtc, range.toUtc, pageSize, page],
    { keepPreviousData: true },
  )

  const data = result.data
  const slow = useSlowFlag(result.loading)
  const totalPages = Math.max(1, data?.totalPages ?? 1)
  const records = data?.records ?? []
  const total = data?.totalRecords ?? 0
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(total, page * pageSize)

  // If the requested page is beyond the end (e.g. after a refresh), clamp it.
  useEffect(() => {
    if (data && data.totalRecords > 0 && page > data.totalPages) setPage(data.totalPages)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, page])

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        title="Crowd Entries"
        subtitle={
          <>
            Visitor sessions at {site.name} · times in {site.timezone}
          </>
        }
        actions={<DayPicker />}
      />

      {slow && <SlowNotice what="Records" />}

      <Card className="overflow-hidden">
        {result.error ? (
          <ErrorState title="Couldn't load entries" description={result.error} onRetry={result.reload} />
        ) : !result.loading && records.length === 0 ? (
          <EmptyState
            title={isToday ? 'No entries recorded today' : 'No entries recorded on this day'}
            description="Visitor sessions will appear here as people enter the site. Pick an earlier day to browse history."
          />
        ) : (
          <EntriesTable records={records} timeZone={site.timezone} loading={result.loading} skeletonRows={pageSize} isToday={isToday} />
        )}

        {total > 0 && (
          <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 text-sm text-ink-500">
              <span aria-live="polite">
                Showing <span className="font-medium text-ink-800">{formatNumber(first)}</span>–
                <span className="font-medium text-ink-800">{formatNumber(last)}</span> of{' '}
                <span className="font-medium text-ink-800">{formatNumber(total)}</span>
              </span>
              <label className="flex items-center gap-2">
                <span className="hidden sm:inline">Rows</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPage(1, Number(e.target.value))}
                  className="h-8 rounded-md border border-line bg-white px-2 text-sm text-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  aria-label="Rows per page"
                >
                  {PAGE_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} onChange={(p) => setPage(p)} disabled={result.loading} />
          </div>
        )}
      </Card>
    </div>
  )
}
