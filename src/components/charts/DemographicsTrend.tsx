import { memo, useMemo } from 'react'
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatHour } from '@/lib/format'
import type { DemographicsBucket } from '@/types/api'
import { axisTick, chartColors, hourTicks } from './chartTheme'
import { ChartTooltipCard } from './ChartTooltip'

interface Props {
  buckets: DemographicsBucket[]
  timeZone: string
  domain: [number, number]
}

function DemographicsTrendImpl({ buckets, timeZone, domain }: Props) {
  const data = useMemo(() => buckets.map((b) => ({ t: b.utc, male: b.male, female: b.female })), [buckets])
  const xDomain: [number, number] = [Math.min(domain[0], data[0]?.t ?? domain[0]), domain[1]]
  const ticks = useMemo(() => hourTicks(xDomain[0], xDomain[1], 2), [xDomain[0], xDomain[1]]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
        <defs>
          <linearGradient id="maleFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chartColors.male} stopOpacity={0.18} />
            <stop offset="100%" stopColor={chartColors.male} stopOpacity={0.01} />
          </linearGradient>
          <linearGradient id="femaleFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chartColors.female} stopOpacity={0.18} />
            <stop offset="100%" stopColor={chartColors.female} stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={chartColors.grid} strokeDasharray="4 4" />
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
        <Legend
          verticalAlign="top"
          align="right"
          height={28}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, color: chartColors.axis }}
        />
        <Tooltip
          cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
          content={({ active, payload }) => {
            const p = payload?.[0]?.payload as { t: number; male: number; female: number } | undefined
            if (!active || !p) return null
            return (
              <ChartTooltipCard
                title={`${formatHour(p.t, timeZone)} – ${formatHour(p.t + 3_600_000, timeZone)}`}
                rows={[
                  { label: 'Male', value: p.male, color: chartColors.male },
                  { label: 'Female', value: p.female, color: chartColors.female },
                ]}
              />
            )
          }}
        />
        <Area
          type="monotone"
          dataKey="male"
          name="Male"
          stroke={chartColors.male}
          strokeWidth={2}
          fill="url(#maleFill)"
          dot={false}
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="female"
          name="Female"
          stroke={chartColors.female}
          strokeWidth={2}
          fill="url(#femaleFill)"
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export const DemographicsTrend = memo(DemographicsTrendImpl)
