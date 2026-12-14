import { useMemo } from 'react'
import { Clock, Footprints, Radio, Users } from 'lucide-react'
import { useSite } from '@/context/SiteContext'
import { useLiveOccupancy } from '@/context/RealtimeContext'
import { useOverviewData } from '@/hooks/useOverviewData'
import { useNow } from '@/hooks/useNow'
import { useSlowFlag } from '@/hooks/useSlowFlag'
import { SlowNotice } from '@/components/ui/SlowNotice'
import { addDays, zonedMidnightUtc } from '@/lib/time'
import { formatDwellKpi, formatHour, formatIsoDay, formatNumber, formatRelative, percentChange } from '@/lib/format'
import { Card, CardHeader } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { Badge } from '@/components/ui/Badge'
import { PageHeader, SectionTitle } from '@/components/layout/PageHeader'
import { DayPicker } from '@/components/layout/DayPicker'
import { SiteGate } from '@/components/layout/SiteGate'
import { KpiCard } from '@/components/dashboard/KpiCard'
import { OccupancyChart } from '@/components/charts/OccupancyChart'
import { DemographicsDonut } from '@/components/charts/DemographicsDonut'
import { DemographicsTrend } from '@/components/charts/DemographicsTrend'
import type { Site } from '@/types/api'

export default function Overview() {
  return <SiteGate>{(site) => <OverviewContent site={site} />}</SiteGate>
}

const SKELETON_BARS = [38, 44, 41, 52, 49, 58, 55, 63, 60, 68, 64, 72, 66, 61, 57, 62, 54, 48]

function ChartSkeleton({ className = 'h-72' }: { className?: string }) {
  return (
    <div className={`flex items-end gap-2 px-5 pb-5 ${className}`} aria-label="Loading chart">
      {SKELETON_BARS.map((h, i) => (
        <div key={i} className="flex-1" style={{ height: `${h}%` }}>
          <Skeleton className="h-full w-full" />
        </div>
      ))}
    </div>
  )
}

function OverviewContent({ site }: { site: Site }) {
  const { day, isToday } = useSite()
  const { range, kpis, previous, occupancy, demographics } = useOverviewData(site, day)
  const now = useNow(15_000)
  const live = useLiveOccupancy(site)
  const liveForView = isToday ? live : null

  const dayDomain = useMemo<[number, number]>(
    () => [zonedMidnightUtc(day, site.timezone), zonedMidnightUtc(addDays(day, 1), site.timezone)],
    [day, site.timezone],
  )

  // The API also returns the bucket that starts at the range end (e.g. next
  // midnight); it lies outside the selected window, so it is not plotted.
  const rangeEnd = range?.toUtc ?? Infinity
  const occBuckets = useMemo(
    () => (occupancy.data?.buckets ?? []).filter((b) => b.utc < rangeEnd),
    [occupancy.data, rangeEnd],
  )
  const hasOccupancy = occBuckets.some((b) => b.avg > 0)
  const latestBucket = occBuckets[occBuckets.length - 1]
  const peakBucket = occBuckets.reduce<(typeof occBuckets)[number] | undefined>(
    (best, b) => (!best || b.avg > best.avg ? b : best),
    undefined,
  )

  const demoBuckets = useMemo(
    () => (demographics.data?.buckets ?? []).filter((b) => b.utc < rangeEnd),
    [demographics.data, rangeEnd],
  )
  // Each bucket is the hour's average male/female presence, so the summary
  // is the mean over hours that had visitors — summing would yield
  // meaningless person-hours.
  const demoAverages = useMemo(() => {
    const active = demoBuckets.filter((b) => b.male + b.female > 0)
    if (active.length === 0) return { male: 0, female: 0 }
    const sum = active.reduce((acc, b) => ({ male: acc.male + b.male, female: acc.female + b.female }), { male: 0, female: 0 })
    return { male: sum.male / active.length, female: sum.female / active.length }
  }, [demoBuckets])
  const hasDemographics = demoAverages.male + demoAverages.female > 0

  const slow = useSlowFlag(kpis.loading || occupancy.loading || demographics.loading)

  const compareLabel = isToday ? 'same time yesterday' : 'previous day'
  const k = kpis.data
  const prev = previous.data

  // ---- Occupancy KPI: live socket value today, API-derived otherwise ----
  let occValue: string | null = null
  let occFootnote: React.ReactNode = null
  let occTitle = 'Live Occupancy'
  if (isToday) {
    if (liveForView) {
      occValue = formatNumber(liveForView.count)
      occFootnote = `Live · updated ${formatRelative(liveForView.receivedAt, now)}`
    } else if (latestBucket) {
      occValue = formatNumber(latestBucket.avg)
      occFootnote = `Hourly average at ${formatHour(latestBucket.utc, site.timezone)} · awaiting live feed`
    }
  } else {
    occTitle = 'Peak Occupancy'
    if (peakBucket) {
      occValue = formatNumber(peakBucket.avg)
      occFootnote = hasOccupancy ? `Highest hourly average, at ${formatHour(peakBucket.utc, site.timezone)}` : 'No occupancy recorded'
    }
  }

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        title="Overview"
        subtitle={
          <>
            {site.name} · {site.city}, {site.country} · times in {site.timezone}
          </>
        }
        actions={<DayPicker />}
      />

      {slow && <SlowNotice what="Results" />}

      <section aria-labelledby="occ-heading" className="space-y-4">
        <SectionTitle>
          <span id="occ-heading">Occupancy</span>
        </SectionTitle>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-2">
            <KpiCard
              title={occTitle}
              icon={Users}
              value={occValue}
              loading={occupancy.loading}
              error={occupancy.error}
              onRetry={occupancy.reload}
              footnote={occFootnote}
              badge={
                liveForView ? (
                  <Badge tone="danger">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger-500" aria-hidden /> Live
                  </Badge>
                ) : undefined
              }
            />
            <KpiCard
              title={isToday ? "Today's Footfall" : 'Footfall'}
              icon={Footprints}
              value={k ? formatNumber(k.footfall.footfall) : null}
              loading={kpis.loading}
              error={kpis.error}
              onRetry={kpis.reload}
              comparison={
                k && prev ? { pct: prev.footfall ? percentChange(k.footfall.footfall, prev.footfall.footfall) : null, label: compareLabel } : null
              }
              footnote="Total entry events"
            />
          </Card>
          <Card>
            <KpiCard
              title="Avg Dwell Time"
              icon={Clock}
              value={k ? formatDwellKpi(k.dwell.avgDwellMinutes) : null}
              loading={kpis.loading}
              error={kpis.error}
              onRetry={kpis.reload}
              comparison={
                k && prev
                  ? {
                      pct: prev.dwell ? percentChange(k.dwell.avgDwellMinutes, prev.dwell.avgDwellMinutes) : null,
                      label: compareLabel,
                    }
                  : null
              }
              footnote={k ? `Across ${formatNumber(k.dwell.dwellRecords)} completed visits` : null}
            />
          </Card>
        </div>

        <Card>
          <CardHeader
            title="Overall Occupancy"
            subtitle="Average number of people on site, per hour"
            actions={
              <span className="flex items-center gap-4 text-xs text-ink-500">
                {kpis.updatedAt && !occupancy.loading && (
                  <span className="hidden sm:inline">Loaded {formatRelative(occupancy.updatedAt ?? kpis.updatedAt, now)}</span>
                )}
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden /> Occupancy
                </span>
                {isToday && (
                  <span className="flex items-center gap-1.5">
                    <Radio className="h-3.5 w-3.5 text-danger-600" aria-hidden /> Now
                  </span>
                )}
              </span>
            }
          />
          {occupancy.loading && !occupancy.data ? (
            <ChartSkeleton className="h-80" />
          ) : occupancy.error && !occupancy.data ? (
            <ErrorState title="Couldn't load occupancy" description={occupancy.error} onRetry={occupancy.reload} />
          ) : !hasOccupancy && !liveForView ? (
            <EmptyState
              title="No occupancy recorded for this day"
              description="The site reported no visitors in this period. Pick an earlier day to explore historical data."
              className="h-80"
            />
          ) : (
            <div className="h-80 px-2 pb-3" role="img" aria-label={`Hourly occupancy chart for ${site.name}`}>
              <OccupancyChart
                buckets={occBuckets}
                timeZone={site.timezone}
                domain={dayDomain}
                liveAt={isToday ? now : null}
                liveValue={liveForView?.count ?? null}
              />
            </div>
          )}
        </Card>
      </section>

      <section aria-labelledby="demo-heading" className="mt-8 space-y-4">
        <SectionTitle>
          <span id="demo-heading">Demographics</span>
        </SectionTitle>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader title="Gender Distribution" subtitle="Average share of visitors on site" />
            <div className="p-5">
              {demographics.loading && !demographics.data ? (
                <div className="flex items-center gap-6">
                  <Skeleton className="h-40 w-40 rounded-full" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ) : demographics.error && !demographics.data ? (
                <ErrorState compact title="Couldn't load demographics" description={demographics.error} onRetry={demographics.reload} />
              ) : !hasDemographics ? (
                <EmptyState compact title="No demographic data" description="No visitor activity in this period." />
              ) : (
                <DemographicsDonut male={demoAverages.male} female={demoAverages.female} />
              )}
            </div>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader title="Demographics Analysis" subtitle="Average male and female visitors on site, per hour" />
            {demographics.loading && !demographics.data ? (
              <ChartSkeleton />
            ) : demographics.error && !demographics.data ? (
              <ErrorState title="Couldn't load demographics" description={demographics.error} onRetry={demographics.reload} />
            ) : !hasDemographics ? (
              <EmptyState title="No demographic data" description="No visitor activity in this period." className="h-72" />
            ) : (
              <div className="h-72 px-2 pb-3" role="img" aria-label="Hourly male versus female trend">
                <DemographicsTrend buckets={demoBuckets} timeZone={site.timezone} domain={dayDomain} />
              </div>
            )}
          </Card>
        </div>
      </section>

      {range && (
        <p className="mt-6 text-xs text-ink-400">
          Analytics window:{' '}
          {isToday
            ? `today ${formatHour(range.fromUtc, site.timezone)}–now`
            : `${formatIsoDay(day)}, full day`}{' '}
          ({site.timezone})
        </p>
      )}
    </div>
  )
}
