import { memo, useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatHour } from '@/lib/format'
import type { OccupancyBucket } from '@/types/api'
import { axisTick, chartColors, hourTicks } from './chartTheme'
import { ChartTooltipCard } from './ChartTooltip'

interface Props {
  buckets: OccupancyBucket[]
  timeZone: string
  /** Domain for the x-axis (full local day). */
  domain: [number, number]
  /** Current instant when viewing today; draws the LIVE marker. */
  liveAt: number | null
  liveValue: number | null
}

interface Point {
  t: number
  avg: number
}

function OccupancyChartImpl({ buckets, timeZone, domain, liveAt, liveValue }: Props) {
  const data = useMemo<Point[]>(() => buckets.map((b) => ({ t: b.utc, avg: Math.round(b.avg * 10) / 10 })), [buckets])
  const xDomain: [number, number] = [Math.min(domain[0], data[0]?.t ?? domain[0]), domain[1]]
  const ticks = useMemo(() => hourTicks(xDomain[0], xDomain[1], 2), [xDomain[0], xDomain[1]]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 24, right: 16, bottom: 4, left: 0 }}>
        <defs>
          <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chartColors.occupancy} stopOpacity={0.22} />
            <stop offset="100%" stopColor={chartColors.occupancy} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={chartColors.grid} strokeDasharray="4 4" vertical />
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={xDomain}
          ticks={ticks}
          tickFormatter={(t: number) => formatHour(t, timeZone)}
          tick={axisTick}
          tickLine={false}
          axisLine={{ stroke: chartColors.grid }}
          label={{ value: 'Time', position: 'insideBottom', offset: -2, fill: chartColors.axis, fontSize: 12 }}
          height={44}
        />
        <YAxis
          allowDecimals={false}
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          width={52}
          label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 12, fill: chartColors.axis, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
          content={({ active, payload }) => {
            const p = payload?.[0]?.payload as Point | undefined
            if (!active || !p) return null
            return (
              <ChartTooltipCard
                title={`${formatHour(p.t, timeZone)} – ${formatHour(p.t + 3_600_000, timeZone)}`}
                rows={[{ label: 'Avg occupancy', value: p.avg, color: chartColors.occupancy }]}
              />
            )
          }}
        />
        <Area
          type="monotone"
          dataKey="avg"
          name="Occupancy"
          stroke={chartColors.occupancy}
          strokeWidth={2}
          fill="url(#occFill)"
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
          isAnimationActive={false}
        />
        {liveAt !== null && (
          <ReferenceLine
            x={liveAt}
            stroke={chartColors.live}
            strokeDasharray="4 3"
            label={{ value: 'LIVE', position: 'top', fill: chartColors.live, fontSize: 10, fontWeight: 700 }}
          />
        )}
        {liveAt !== null && liveValue !== null && (
          <ReferenceDot x={liveAt} y={liveValue} r={5} fill={chartColors.live} stroke="#fff" strokeWidth={2} />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}

export const OccupancyChart = memo(OccupancyChartImpl)
