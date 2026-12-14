import { memo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatAverage } from '@/lib/format'
import { chartColors } from './chartTheme'
import { ChartTooltipCard } from './ChartTooltip'

/**
 * The demographics API returns, per hour, the average number of male and
 * female visitors on site (male + female equals that hour's occupancy).
 * Props are those values averaged over the hours in the selected window.
 */
interface Props {
  male: number
  female: number
}

function pct(part: number, total: number): string {
  return total > 0 ? `${((part / total) * 100).toFixed(1)}%` : '—'
}

function DemographicsDonutImpl({ male, female }: Props) {
  const total = male + female
  const data = [
    { name: 'Male', value: male, color: chartColors.male },
    { name: 'Female', value: female, color: chartColors.female },
  ]

  return (
    <div className="flex h-full flex-col items-center gap-5 sm:flex-row lg:flex-col">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="100%"
              paddingAngle={2}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                const item = payload?.[0]
                if (!active || !item) return null
                const color = item.name === 'Male' ? chartColors.male : chartColors.female
                return (
                  <ChartTooltipCard title={String(item.name)} rows={[{ label: 'Avg on site', value: Number(item.value), color }]} />
                )
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[11px] text-ink-500">Avg on site</p>
            <p className="text-xl font-semibold tabular-nums text-ink-900">{formatAverage(total)}</p>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-3">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-3">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: d.color }} aria-hidden />
            <span className="text-sm text-ink-700">{d.name}</span>
            <span className="ml-auto text-sm font-semibold tabular-nums text-ink-900">{pct(d.value, total)}</span>
            <span className="w-16 text-right text-xs tabular-nums text-ink-500" title="Average visitors on site per hour">
              {formatAverage(d.value)} avg
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export const DemographicsDonut = memo(DemographicsDonutImpl)
